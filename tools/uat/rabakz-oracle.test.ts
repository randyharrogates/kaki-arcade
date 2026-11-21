import { expect, it } from 'vitest';
import { buildAnswerMap } from './rabakz-oracle';

it('RZ-015 keeps different answers for identical picture prompts across bank files', () => {
  const file = (id: string, answer: string) => ({ text: JSON.stringify({ questions: [
    { id, prompt: 'Which animal, plant or space object is shown?', options: ['Wrong', answer], correct: 1 },
  ] }) });
  expect(buildAnswerMap([file('moon', 'Moon'), file('flower', 'Daisy')])).toEqual({ moon: 'Moon', flower: 'Daisy' });
  expect(() => buildAnswerMap([file('moon', 'Moon'), file('moon', 'Daisy')])).toThrow('Duplicate shipped question ID');
  expect(() => buildAnswerMap([{ text: '{"questions":[{"id":"bad","options":[],"correct":0}]}' }])).toThrow('Invalid shipped question');
});

it('RZ-015 ignores bank metadata and rejects missing IDs instead of using prompt text', () => {
  expect(buildAnswerMap([{ text: '{"categories":[]}' }, { text: '{"questions":[]}' }])).toEqual({});
  expect(() => buildAnswerMap([{ text: JSON.stringify({ questions: [
    { prompt: 'Shared prompt', options: ['Moon'], correct: 0 },
  ] }) }])).toThrow('Invalid shipped question ID');
});
