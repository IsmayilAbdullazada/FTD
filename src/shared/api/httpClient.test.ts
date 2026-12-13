import { afterEach, expect, test, vi } from 'vitest';
afterEach(() => vi.unstubAllGlobals());
test('preview sends its scoped header, blocks writes and fails closed if a proxy loses the target identity', async () => {
  const { setPreviewSession, requestJson } = await import('./httpClient');
  const fetchMock = vi.fn(async () =>
    Response.json({ user: { id: 'actual-admin' } }),
  );
  vi.stubGlobal('fetch', fetchMock);
  setPreviewSession('scoped-test-token', 'User-123', 'target-care');
  try {
    await expect(
      requestJson('/api/v1/posts', { method: 'POST' }),
    ).rejects.toThrow('Preview is read-only');
    expect(fetchMock).not.toHaveBeenCalled();
    await expect(requestJson('/api/v1/users/me')).rejects.toThrow(
      'Preview identity could not be verified',
    );
    const options = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(new Headers(options[1].headers).get('X-Preview-Token')).toBe(
      'scoped-test-token',
    );
  } finally {
    setPreviewSession(null);
  }
});

test('a stale read retries after password renewal, while a fresh 401 still expires the session', async () => {
  vi.resetModules();
  const { apiFetch } = await import('./httpClient');
  let resolveOldRequest!: (response: Response) => void;
  const oldResponse = new Promise<Response>((resolve) => {
    resolveOldRequest = resolve;
  });
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockReturnValueOnce(oldResponse)
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(Response.json({ posts: [] }))
      .mockResolvedValueOnce(new Response(null, { status: 401 })),
  );
  const expired = vi.fn();
  window.addEventListener('jh:session-expired', expired);
  try {
    await apiFetch('/api/v1/auth/login', { method: 'POST' });
    const previousSessionRequest = apiFetch('/api/v1/posts');
    await apiFetch('/api/v1/auth/change-password', { method: 'POST' });
    resolveOldRequest(new Response(null, { status: 401 }));
    expect((await previousSessionRequest).ok).toBe(true);
    expect(expired).not.toHaveBeenCalled();

    await apiFetch('/api/v1/posts');
    expect(expired).toHaveBeenCalledTimes(1);
  } finally {
    window.removeEventListener('jh:session-expired', expired);
  }
});

test('a current-user response arriving after logout cannot mark the transport signed in again', async () => {
  vi.resetModules();
  const { apiFetch } = await import('./httpClient');
  let resolveIdentity!: (response: Response) => void;
  const identity = new Promise<Response>((resolve) => {
    resolveIdentity = resolve;
  });
  vi.stubGlobal(
    'fetch',
    vi
      .fn()
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockReturnValueOnce(identity)
      .mockResolvedValueOnce(Response.json({ success: true }))
      .mockResolvedValueOnce(new Response(null, { status: 401 })),
  );
  const expired = vi.fn();
  window.addEventListener('jh:session-expired', expired);
  try {
    await apiFetch('/api/v1/auth/login', { method: 'POST' });
    const pendingIdentity = apiFetch('/api/v1/users/me');
    await apiFetch('/api/v1/auth/logout', { method: 'POST' });
    resolveIdentity(Response.json({ user: { id: 'synthetic-user' } }));
    await pendingIdentity;
    await apiFetch('/api/v1/posts');
    expect(expired).not.toHaveBeenCalled();
  } finally {
    window.removeEventListener('jh:session-expired', expired);
  }
});

test('session renewal never automatically repeats a write rejected under the previous cookie', async () => {
  vi.resetModules();
  const { apiFetch } = await import('./httpClient');
  let resolveWrite!: (response: Response) => void;
  const writing = new Promise<Response>((resolve) => {
    resolveWrite = resolve;
  });
  const fetchMock = vi
    .fn()
    .mockResolvedValueOnce(Response.json({ success: true }))
    .mockReturnValueOnce(writing)
    .mockResolvedValueOnce(Response.json({ success: true }));
  vi.stubGlobal('fetch', fetchMock);
  await apiFetch('/api/v1/auth/login', { method: 'POST' });
  const pendingWrite = apiFetch('/api/v1/posts', { method: 'POST' });
  await apiFetch('/api/v1/auth/change-password', { method: 'POST' });
  resolveWrite(new Response(null, { status: 401 }));
  expect((await pendingWrite).status).toBe(401);
  expect(fetchMock).toHaveBeenCalledTimes(3);
});
