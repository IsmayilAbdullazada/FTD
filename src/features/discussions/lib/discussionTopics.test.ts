import { describe, expect, it } from 'vitest';
import {
  DISCUSSION_TOPICS,
  isDiscussionTopic,
} from './discussionTopics';
import { isValidEditedTitle } from './discussionTopics';

describe('discussionTopics', () => {
  it('contains all 20 discussion topics', () => {
    expect(DISCUSSION_TOPICS).toHaveLength(20);
  });

  it('does not contain duplicate topics', () => {
    expect(new Set(DISCUSSION_TOPICS).size)
      .toBe(DISCUSSION_TOPICS.length);
  });

  it('includes Other as a fallback topic', () => {
    expect(DISCUSSION_TOPICS).toContain('Other');
  });

  it.each(DISCUSSION_TOPICS)(
    'accepts the topic %s',
    (topic) => {
      expect(isDiscussionTopic(topic)).toBe(true);
    },
  );

  it('rejects invalid topics', () => {
    expect(isDiscussionTopic('')).toBe(false);
    expect(isDiscussionTopic('Random title')).toBe(false);
  });
});

describe('isValidEditedTitle', () => {
    it('preserves existing discussion titles', () => {
      expect(
        isValidEditedTitle(
          'Alpha Testing Discussion',
          'Alpha Testing Discussion',
        ),
      ).toBe(true);
    });
  
    it('allows changing between discussion topics', () => {
      expect(
        isValidEditedTitle('Safety', 'Therapist'),
      ).toBe(true);
    });
  
    it('allows categorizing an existing discussion', () => {
      expect(
        isValidEditedTitle(
          'Other',
          'Alpha Testing Discussion',
        ),
      ).toBe(true);
    });
  
    it('rejects arbitrary new titles', () => {
      expect(
        isValidEditedTitle('Random title', 'Therapist'),
      ).toBe(false);
    });
  
    it('rejects replacing a legacy title with another free-text title', () => {
      expect(
        isValidEditedTitle('New title', 'Old title'),
      ).toBe(false);
    });
  
    it('rejects empty titles', () => {
      expect(
        isValidEditedTitle('', 'Therapist'),
      ).toBe(false);
    });
  });