import { useId } from 'react';
import { fieldClassName } from '@/shared/components/Button';
import type { DiscussionTopic } from '../lib/discussionTopics';

export const DISCUSSION_TOPIC_GROUPS = {
  'Daily care and activities': [
    'Behavior management',
    'Hygiene management',
    'Incontinence management',
    'Activities',
    'Safety',
    'Useful products',
  ],
  'Support and care services': [
    'Local support groups',
    'Day program',
    'Companion care',
    'Residential facility',
    'Useful services',
    'Friendly help',
    'Social get together',
  ],
  'Professional and planning support': [
    'Therapist',
    'PT/OT/Speech',
    'Care manager',
    'Social worker',
    'Elder care attorney',
    'Financial planner',
  ],
} as const satisfies Record<string, readonly DiscussionTopic[]>;

export function QuestionAndTopicFields({
  question,
  topic,
  onQuestionChange,
  onTopicChange,
}: {
  question: string;
  topic: string;
  onQuestionChange: (value: string) => void;
  onTopicChange: (value: string) => void;
}) {
  const id = useId();
  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <label
          htmlFor={`${id}-question`}
          className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
        >
          Question
        </label>
        <input
          id={`${id}-question`}
          value={question}
          onChange={(event) => onQuestionChange(event.target.value)}
          maxLength={255}
          required
          aria-describedby={`${id}-question-hint`}
          placeholder="What would you like to ask?"
          className={fieldClassName + ' min-h-11'}
        />
        <p
          id={`${id}-question-hint`}
          className="text-xs text-slate-600 dark:text-slate-400"
        >
          This becomes the headline of your post.
        </p>
      </div>
      <div className="space-y-1.5">
        <label
          htmlFor={`${id}-topic`}
          className="block text-sm font-semibold text-slate-700 dark:text-slate-200"
        >
          Topic
        </label>
        <select
          id={`${id}-topic`}
          value={topic}
          onChange={(event) => onTopicChange(event.target.value)}
          required
          aria-describedby={`${id}-topic-hint`}
          className={fieldClassName + ' min-h-11'}
        >
          <option value="" disabled>
            Select a topic
          </option>
          {Object.entries(DISCUSSION_TOPIC_GROUPS).map(([group, topics]) => (
            <optgroup key={group} label={group}>
              {topics.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </optgroup>
          ))}
          <option value="Other">Other</option>
        </select>
        <p
          id={`${id}-topic-hint`}
          className="text-xs text-slate-600 dark:text-slate-400"
        >
          Choose the category that best fits, or select Other.
        </p>
      </div>
    </div>
  );
}
