// Toasts and confirm dialogs.
import { useEffect, useRef } from 'react';
import { create } from 'zustand';
import { Btn, Txt, View } from './kit';
import { useColors } from './theme';

type Ask = { title: string; body?: string; ok: string; danger?: boolean; onOk: () => void } | null;
const useFeedback = create<{ toast: string; ask: Ask; n: number }>(() => ({ toast: '', ask: null, n: 0 }));

export const toast = (msg: string) => useFeedback.setState((s) => ({ toast: msg, n: s.n + 1 }));
export const confirm = (a: NonNullable<Ask>) => useFeedback.setState({ ask: a });
/** Show the store's error, or the success message. Returns true on success. */
export const report = (err: string | null, ok: string) => {
  toast(err ?? ok);
  return !err;
};

export function FeedbackHost() {
  const c = useColors();
  const { toast: msg, ask: live, n } = useFeedback();
  const last = useRef<Ask>(null);
  if (live) last.current = live;
  const ask = live ?? last.current;
  useEffect(() => {
    if (!msg) return;
    const t = setTimeout(() => useFeedback.setState({ toast: '' }), 3200);
    return () => clearTimeout(t);
  }, [msg, n]);
  const close = () => useFeedback.setState({ ask: null });
  return (
    <>
      {!!msg && (
        <div role="status" aria-live="polite" style={{ position: 'fixed', left: 0, right: 0, bottom: 96, display: 'flex', justifyContent: 'center', padding: '0 16px', zIndex: 99, pointerEvents: 'none' }}>
          <div style={{ background: c.ink, borderRadius: 12, padding: '12px 16px', maxWidth: 520 }}>
            <Txt style={{ color: c.bg }} w={600}>{msg}</Txt>
          </div>
        </div>
      )}
      {!!live && (
        <div onClick={close} style={{ position: 'fixed', inset: 0, background: '#0008', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, zIndex: 100 }}>
          <div role="dialog" aria-modal onClick={(e) => e.stopPropagation()} style={{ background: c.bg, border: `1px solid ${c.line}`, borderRadius: 18, padding: 20, maxWidth: 440, width: '100%', boxSizing: 'border-box' }}>
            <Txt size={18} w={800}>{ask?.title}</Txt>
            {!!ask?.body && <View style={{ marginTop: 8 }}><Txt color={c.mute}>{ask.body}</Txt></View>}
            <View style={{ flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
              <Btn label="Cancel" onPress={close} />
              <Btn label={ask?.ok ?? 'OK'} kind={ask?.danger ? 'sos' : 'pri'} onPress={() => { const f = ask?.onOk; close(); f?.(); }} />
            </View>
          </div>
        </div>
      )}
    </>
  );
}
