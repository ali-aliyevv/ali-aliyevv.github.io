// How the assistant reads a question: intent, unknown technology and answer language.
import { describe, expect, it } from 'vitest';
import { clean, detect, match } from '../src/scripts/features/assistant/intents';

const intent = (q: string): string | undefined => match(clean(q))?.id;

describe('assistant intents', () => {
  it('normalises questions for keyword matching', () => {
    expect(clean('  Əli kimdir?! ')).toBe(' eli kimdir ');
    expect(clean('Next.js, React.')).toBe(' next.js react ');
  });

  it.each([
    ['Who is Ali?', 'about'],
    ['Əli kimdir?', 'about'],
    ['Ali', 'about'],
    ['Does he know Python?', 's_python'],
    ['salam', 'greet'],
    ['thanks!', 'thanks'],
    ['Is he open to work?', 'hire'],
    ['tell me about magcool', 'p_magcool'],
    ['kadrradar', 'p_kadrradar'],
    ['tell me about WatchParty', 'p_watchparty'],
    ['can I watch Netflix with friends?', 'p_watchparty'],
    ['switch to english', 'lang'],
    ['are you a bot?', 'who'],
  ])('%s → %s', (q, id) => {
    expect(intent(q)).toBe(id);
  });

  it('recognises technologies that are not on the page', () => {
    const m = match(clean('Does he know Java?'));
    expect(m?.id).toBe('tech');
    expect(m?.u?.[1]).toBe('Java');
  });

  it('returns nothing for questions it cannot place', () => {
    expect(match(clean('what is the meaning of life'))).toBeNull();
  });

  it('answers in the language of the question', () => {
    const d = (q: string, page: 'en' | 'az' = 'en') => detect(q, clean(q), page);
    expect(d('Əli harada işləyib?')).toBe('az');
    expect(d('layihələri')).toBe('az');
    expect(d('what are his skills?', 'az')).toBe('en');
    expect(d('кто такой Али?', 'az')).toBe('en');
    expect(d('kadrradar', 'az')).toBe('az');
    expect(d('kadrradar', 'en')).toBe('en');
  });
});
