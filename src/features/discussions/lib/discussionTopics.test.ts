import { describe, expect, it, test } from 'vitest';
import { DISCUSSION_TOPICS, isDiscussionTopic } from './discussionTopics';
import { DISCUSSION_TOPIC_GROUPS } from '../components/QuestionAndTopicFields';

describe('discussionTopics', () => {
  it('contains all 20 discussion topics', () => {
    expect(DISCUSSION_TOPICS).toHaveLength(20);
  });

  it('does not contain duplicate topics', () => {
    expect(new Set(DISCUSSION_TOPICS).size).toBe(DISCUSSION_TOPICS.length);
  });

  it('includes Other as a fallback topic', () => {
    expect(DISCUSSION_TOPICS).toContain('Other');
  });

  it.each(DISCUSSION_TOPICS)('accepts the topic %s', (topic) => {
    expect(isDiscussionTopic(topic)).toBe(true);
  });

  it('rejects invalid topics', () => {
    expect(isDiscussionTopic('')).toBe(false);
    expect(isDiscussionTopic('Random title')).toBe(false);
  });
});

test('the grouped topic picker includes each allowed category once', () => {
  const options = [...Object.values(DISCUSSION_TOPIC_GROUPS).flat(), 'Other'];
  expect(options.sort()).toEqual([...DISCUSSION_TOPICS].sort());
});
