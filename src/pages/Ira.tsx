// IRA assistant. This build answers from the data in the browser only.
// It never takes an action by itself: anything that spends money or raises
// an SOS is offered as a button the user must click.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { dueText, health, inr, schedule } from '../logic';
import { useApp, useMe, type Account, type IraMsg } from '../store';
import { Btn, Chips, Icon, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';
import { Intro } from '../ui/Intro';
import { speak, useListen } from '../ui/speech';

function answer(q: string, a: Account): IraMsg {
  const t = q.toLowerCase();
  const has = (...w: string[]) => w.some((x) => t.includes(x));
  if (has('accident', 'sos', 'breakdown', 'tow', 'puncture', 'stuck', 'emergency', 'help me'))
    return { who: 'ira', text: 'If anyone is hurt, call 112 now. To get roadside help, open SOS and pick what happened. I will not send a request without you confirming it.', action: { label: 'Open roadside & SOS', route: '/sos' } };
  if (has('balance', 'wallet', 'money'))
    return { who: 'ira', text: `Your wallet has ${inr(a.bal)}. Last transaction: ${a.tx[0] ? `${a.tx[0].label}, ${inr(a.tx[0].amt)}` : 'none'}.`, action: { label: 'Open wallet', route: '/wallet' } };
  if (has('challan', 'fine')) {
    const p = a.challans.filter((x) => x.st === 'Pending');
    return { who: 'ira', text: p.length ? `${p.length} unpaid: ${p.map((x) => `${x.o} on ${x.reg} (${inr(x.a)})`).join('; ')}.` : 'No unpaid challans.', action: p.length ? { label: 'Review and pay', route: '/fastag' } : undefined };
  }
  if (has('fastag', 'toll'))
    return { who: 'ira', text: a.tags.map((x) => `${x.reg}: ${inr(x.bal)}`).join(', ') + '.', action: { label: 'Recharge FASTag', route: '/fastag' } };
  if (has('puc', 'document', 'insurance', 'expire')) {
    const d = a.docs.filter((x) => x.st !== 'ok');
    return { who: 'ira', text: d.length ? d.map((x) => `${x.n} for ${x.v}: ${x.exp}`).join('; ') + '.' : 'All your documents are valid.', action: { label: 'Open document vault', route: '/docs' } };
  }
  if (has('service', 'due', 'oil', 'maintenance', 'health')) {
    const w = [...a.veh].sort((x, y) => health(x) - health(y))[0];
    if (!w) return { who: 'ira', text: 'Add a vehicle first.' };
    const due = schedule(w).filter((x) => x.st !== 'OK').slice(0, 3);
    return { who: 'ira', text: `${w.reg} needs the most attention (health ${health(w)}/100). ${due.map((x) => `${x.n} ${dueText(x)}`).join('; ')}.`, action: { label: 'Book a service', route: '/service' } };
  }
  if (has('fuel', 'petrol', 'diesel', 'charging', 'charger', 'nearby', 'hospital', 'parking'))
    return { who: 'ira', text: `I can show places near ${a.area}.`, action: { label: 'Open Nearby', route: '/nearby' } };
  if (has('order', 'parts', 'buy'))
    return { who: 'ira', text: 'Your parts orders and the shop are here.', action: { label: 'My orders', route: '/orders' } };
  return { who: 'ira', text: 'I can help with your wallet, challans, FASTag, documents, service due, nearby places and roadside help. Try one of the suggestions.' };
}

const SUGGEST = ['What is my balance?', 'Any challans?', 'What service is due?', 'Which documents expire?', 'I had a breakdown'];

export default function Ira() {
  const c = useColors();
  const go = useNavigate();
  const me = useMe();
  const pushIra = useApp((s) => s.pushIra);
  const [q, setQ] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const msgs: IraMsg[] = me.ira.length ? me.ira : [{ who: 'ira', text: `Hi ${me.name.split(' ')[0]}, I am IRA. Ask me about your vehicles, wallet or documents.` }];
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs.length]);

  const ask = (text: string, aloud = false) => {
    if (!text.trim()) return;
    const reply = answer(text, me);
    pushIra([{ who: 'me', text: text.trim() }, reply]);
    setQ('');
    if (aloud) speak(reply.text);
  };
  // What is said shows in the box as you speak, then is sent; spoken questions get spoken answers.
  const mic = useListen((text, final) => { if (final) ask(text, true); else setQ(text); });
  // plays each time IRA is opened; 'leave' fades it out while the chat slides in
  const [intro, setIntro] = useState<'play' | 'leave' | 'done'>('play');
  return (
    <>
    {intro !== 'done' && <Intro onLeave={() => setIntro('leave')} onDone={() => setIntro('done')} />}
    <View className={intro === 'play' ? undefined : 'ira-enter'} style={{ minHeight: 'calc(100vh - 53px)' }}>
      <View className="ira-msgs" style={{ flex: 1, padding: 16, gap: 10 }}>
        {msgs.map((m, i) => (
          <View key={i} style={{ alignSelf: m.who === 'me' ? 'flex-end' : 'flex-start', maxWidth: '85%', background: m.who === 'me' ? c.br : c.sf, borderRadius: 16, padding: 12, gap: 8 }}>
            <Txt color={m.who === 'me' ? '#fff' : c.ink}>{m.text}</Txt>
            {!!m.action && <Btn label={m.action.label} small kind="pri" onPress={() => go(m.action!.route)} />}
          </View>
        ))}
        <div ref={end} />
      </View>
      <View className="ira-composer" style={{ position: 'sticky', bottom: 0, background: c.bg, padding: 12, gap: 8, borderTop: `1px solid ${c.line}` }}>
        <Chips items={SUGGEST} value="" onChange={(t) => ask(t)} />
        <form onSubmit={(e) => { e.preventDefault(); ask(q); }} style={{ display: 'flex', gap: 8 }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 0, display: 'flex' }}>
            <button
              type="button"
              onClick={mic.toggle}
              aria-label={mic.listening ? 'Stop listening' : 'Speak to IRA'}
              aria-pressed={mic.listening}
              title={mic.listening ? 'Stop listening' : 'Speak to IRA'}
              className={mic.listening ? 'mic-on' : undefined}
              style={{ position: 'absolute', left: 5, top: 5, bottom: 5, width: 38, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 0, border: 'none', borderRadius: 9, background: mic.listening ? c.sos : c.sf, cursor: 'pointer' }}
            >
              <Icon name="mic" size={20} color={mic.listening ? '#fff' : c.br2} />
            </button>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={mic.listening ? 'Listening…' : 'Ask IRA…'}
              aria-label="Message to IRA"
              style={{ flex: 1, minWidth: 0, width: '100%', border: `1px solid ${c.line}`, borderRadius: 12, minHeight: 48, padding: '0 14px 0 52px', font: 'inherit', fontWeight: 500, fontSize: 16, color: c.ink, background: c.bg }}
            />
          </div>
          <Btn label="Send" kind="pri" icon="send" onPress={() => ask(q)} />
        </form>
      </View>
    </View>
    </>
  );
}
