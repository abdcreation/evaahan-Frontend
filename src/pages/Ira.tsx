// IRA assistant. It answers from what it knows about the site (../ira/knowledge) and the user's own data.
// It never takes an action by itself: anything that spends money or raises
// an SOS is offered as a button the user must click.
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { askIra } from '../ira/ask';
import { useApp, useMe, type IraMsg } from '../store';
import { Btn, Chips, Icon, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';
import { Intro } from '../ui/Intro';
import { speak, useListen } from '../ui/speech';

const SUGGEST = ['What can this website do?', 'How do I book a service?', 'What is my balance?', 'Any challans?', 'What service is due?', 'Which documents expire?', 'I had a breakdown'];

export default function Ira() {
  const c = useColors();
  const go = useNavigate();
  const me = useMe();
  const pushIra = useApp((s) => s.pushIra);
  const [q, setQ] = useState('');
  const end = useRef<HTMLDivElement>(null);
  const msgs: IraMsg[] = me.ira.length ? me.ira : [{ who: 'ira', text: `Hi ${me.name.split(' ')[0]}, I am IRA. Ask me anything about eVaahan, your vehicles, wallet or documents.` }];
  useEffect(() => { end.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs.length]);

  const [thinking, setThinking] = useState(false);
  const ask = async (text: string, aloud = false) => {
    if (!text.trim() || thinking) return;
    const { jobs, orders, sos } = useApp.getState();
    pushIra([{ who: 'me', text: text.trim() }]);
    setQ('');
    setThinking(true);
    const reply = await askIra(text.trim(), { me, jobs, orders, sos }, me.ira);
    setThinking(false);
    pushIra([reply]);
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
        {thinking && <View style={{ alignSelf: 'flex-start', background: c.sf, borderRadius: 16, padding: 12 }}><Txt color={c.mute}>IRA is typing…</Txt></View>}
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
