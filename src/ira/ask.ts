import { post } from '../api';
import type { IraMsg } from '../store';
import { accountNotes, answer, isEmergency, type Ctx } from './knowledge';

const OPEN: Record<string, string> = {
  '/': 'Open home', '/vehicles': 'Open vehicles', '/wallet': 'Open wallet', '/shop': 'Open shop', '/cart': 'Open cart', '/orders': 'My orders',
  '/service': 'Open service', '/sos': 'Open roadside & SOS', '/fastag': 'Open FASTag & challans', '/docs': 'Open document vault',
  '/insurance': 'Open insurance', '/nearby': 'Open Nearby', '/profile': 'Open profile', '/help': 'Open help', '/work': 'Open work desk', '/more': 'Open More',
};

/** IRA's reply: from Claude when the server has it switched on, otherwise from the built-in topics. */
export async function askIra(question: string, ctx: Ctx, earlier: IraMsg[]): Promise<IraMsg> {
  if (!isEmergency(question)) {
    try {
      const res = await post<{ ai: boolean; answer?: string; screen?: string | null }>('/ira/ask', {
        question: question.slice(0, 500),
        account: accountNotes(ctx),
        history: earlier.slice(-6).map((m) => ({ who: m.who, text: m.text.slice(0, 2000) })),
      });
      if (res.ai && res.answer) return { who: 'ira', text: res.answer, action: res.screen && OPEN[res.screen] ? { label: OPEN[res.screen], route: res.screen } : undefined };
    } catch {
      /* server unreachable or too many questions: answer from the built-in topics */
    }
  }
  return answer(question, ctx);
}
