import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { authApi } from './authApi';
const payload = {
  token: 'I'.repeat(43),
  password: 'Registration-fixture-password!',
  guidelinesAccepted: true as const,
  carePartnerDetails: {
    patientAge: 70,
    carePartnerAge: 64,
    relationshipToPatient: 'Spouse',
    county: 'Synthetic County',
    state: 'Maryland',
  },
};
beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test('a stalled registration aborts at 30 seconds with sign-in guidance and never retries its write', async () => {
  let signal: AbortSignal | undefined;
  const fetchMock = vi.fn(
    (_input: RequestInfo | URL, options?: RequestInit) =>
      new Promise<Response>((_resolve, reject) => {
        signal = options?.signal ?? undefined;
        signal?.addEventListener('abort', () =>
          reject(new DOMException('Aborted', 'AbortError')),
        );
      }),
  );
  vi.stubGlobal('fetch', fetchMock);
  const result = authApi.registerWithInvite(payload);
  const failure = expect(result).rejects.toMatchObject({
    status: 408,
    code: 'REGISTRATION_TIMEOUT',
    message: expect.stringContaining('try signing in with the invited email'),
  });
  await vi.advanceTimersByTimeAsync(29_999);
  expect(signal?.aborted).toBe(false);
  await vi.advanceTimersByTimeAsync(1);
  await failure;
  expect(signal?.aborted).toBe(true);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(vi.getTimerCount()).toBe(0);
});

test('a completed registration cancels its deadline rather than aborting later', async () => {
  let signal: AbortSignal | undefined;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (_input: RequestInfo | URL, options?: RequestInit) => {
      signal = options?.signal ?? undefined;
      return new Response(
        JSON.stringify({
          success: true,
          user: { id: 'user-registration-fixture' },
        }),
        { status: 201, headers: { 'Content-Type': 'application/json' } },
      );
    }),
  );
  expect(await authApi.registerWithInvite(payload)).toMatchObject({
    success: true,
    user: { id: 'user-registration-fixture' },
  });
  expect(vi.getTimerCount()).toBe(0);
  await vi.advanceTimersByTimeAsync(60_000);
  expect(signal?.aborted).toBe(false);
});
