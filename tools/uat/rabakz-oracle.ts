import type { Page } from 'playwright';
import type { publicView } from '../../games/rabakz/src/rules/views';

/** RZ-015: copy is not unique, including the shared picture-question prompt. */
export function buildAnswerMap(files: readonly { text: string }[]): Record<string, string> {
  const answers: Record<string, string> = Object.create(null) as Record<string, string>;
  for (const file of files) {
    const chunk = JSON.parse(file.text) as { questions?: { id: string; options: string[]; correct: number }[] };
    for (const q of chunk.questions ?? []) {
      const answer = q.options[q.correct];
      if (!q.id || typeof answer !== 'string') throw new Error('Invalid shipped question ID or answer');
      if (Object.hasOwn(answers, q.id)) throw new Error(`Duplicate shipped question ID: ${q.id}`);
      answers[q.id] = answer;
    }
  }
  return answers;
}

/** Read shipped content on the TV only; never expose the oracle to controllers. */
export async function loadAnswerMap(host: Page) {
  const files = await host.evaluate(async () => {
    const path = '/@id/__x00__virtual:rabakz-bank';
    const loaded = await import(path) as { default: { files: { text: string }[] } };
    return loaded.default.files;
  });
  return buildAnswerMap(files);
}

/** Same read-only public-view seam as R-06. Install before room navigation. */
export async function observeRabakz(host: Page) {
  await host.route('**/src/session-adapter.ts', async route => {
    const response = await route.fetch();
    const source = await response.text();
    if (source.split('runner = next;').length !== 2) throw new Error('Public-view observation seam changed');
    await route.fulfill({ response, body: source.replace('runner = next;', `runner = next;
      Reflect.set(window, 'uatRabakzPublic', () => runner === next && next.state ? loaded.game.publicView(next.state) : null);`) });
  });
}

export async function readRabakz(host: Page) {
  return host.evaluate(() => {
    const read = Reflect.get(window, 'uatRabakzPublic') as undefined | (() => unknown);
    const view = typeof read === 'function' ? read() as ReturnType<typeof publicView> | null : null;
    if (!view) throw new Error('Current TV public view unavailable');
    return view;
  });
}

export async function currentQuestionId(host: Page, round?: number) {
  const view = await readRabakz(host);
  if (!view.question?.id || (round !== undefined && view.round !== round)) throw new Error('Current public question ID unavailable');
  return view.question.id;
}
