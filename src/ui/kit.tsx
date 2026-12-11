// Small set of building blocks every screen uses (plain DOM + inline styles).
import { useState, type CSSProperties, type ReactNode } from 'react';
import { IP } from './icons';
import { useColors, weightOf, type Weight } from './theme';

export type IconName = keyof typeof IP;
export type Style = CSSProperties;

/** Flex column box (the default layout primitive). */
export function View({ children, style, ...rest }: { children?: ReactNode; style?: Style } & React.HTMLAttributes<HTMLDivElement>) {
  return <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, boxSizing: 'border-box', ...style }} {...rest}>{children}</div>;
}

export function Icon({ name, size = 18, color }: { name: IconName | string; size?: number; color?: string }) {
  const c = useColors();
  const d = IP[name as IconName] ?? IP.grid;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color ?? c.ink} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }} aria-hidden>
      <path d={d} />
    </svg>
  );
}

export function Txt({ children, size = 15, w = 400, color, style, lines }: { children: ReactNode; size?: number; w?: Weight; color?: string; style?: Style; lines?: number }) {
  const c = useColors();
  const clamp: Style = lines ? { display: '-webkit-box', WebkitLineClamp: lines, WebkitBoxOrient: 'vertical', overflow: 'hidden' } : {};
  return (
    <span style={{ fontWeight: weightOf(w), fontSize: size, lineHeight: `${Math.round(size * 1.4)}px`, color: color ?? c.ink, fontVariantNumeric: 'tabular-nums', whiteSpace: 'pre-line', overflowWrap: 'anywhere', ...clamp, ...style }}>
      {children}
    </span>
  );
}

/** Page with a title. */
export function Screen({ title, sub, children, right }: { title?: string; sub?: string; children?: ReactNode; right?: ReactNode }) {
  const c = useColors();
  return (
    <View style={{ gap: 16, padding: 20, paddingBottom: 24, background: c.bg }}>
      {!!title && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <View style={{ flex: 1 }}>
            <Txt size={24} w={800}>{title}</Txt>
            {!!sub && <Txt color={c.mute}>{sub}</Txt>}
          </View>
          {right}
        </View>
      )}
      {children}
    </View>
  );
}

export function Card({ title, children, style, right, tone }: { title?: string; children?: ReactNode; style?: Style; right?: ReactNode; tone?: 'sf' | 'br' | 'sos' }) {
  const c = useColors();
  const bg = tone === 'br' ? c.br : tone === 'sos' ? c.sos : tone === 'sf' ? c.sf : c.bg;
  return (
    <View style={{ backgroundColor: bg, border: `1px solid ${tone ? bg : c.line}`, borderRadius: 16, padding: 16, gap: 12, ...style }}>
      {!!title && (
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Txt size={16} w={800} style={{ flex: 1 }} color={tone === 'br' || tone === 'sos' ? '#fff' : undefined}>{title}</Txt>
          {right}
        </View>
      )}
      {children}
    </View>
  );
}

type BtnKind = 'pri' | 'sos' | 'plain' | 'ghost';
export function Btn({ label, onPress, kind = 'plain', icon, disabled, small, style }: { label: string; onPress: () => void; kind?: BtnKind; icon?: IconName; disabled?: boolean; small?: boolean; style?: Style }) {
  const c = useColors();
  const bg = kind === 'pri' ? c.br : kind === 'sos' ? c.sos : kind === 'ghost' ? 'transparent' : c.sf;
  const fg = kind === 'pri' || kind === 'sos' ? '#fff' : kind === 'ghost' ? c.br2 : c.ink;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onPress}
      style={{
        background: bg, color: fg, borderRadius: 10, minHeight: small ? 36 : 48, padding: small ? '0 12px' : '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
        opacity: disabled ? 0.45 : 1, cursor: disabled ? 'not-allowed' : 'pointer', border: kind === 'plain' ? `1px solid ${c.line}` : 'none', font: 'inherit', fontWeight: 600, fontSize: small ? 14 : 15, boxSizing: 'border-box', ...style,
      }}>
      {!!icon && <Icon name={icon} color={fg} size={small ? 16 : 18} />}
      {label}
    </button>
  );
}

export function Chips<T extends string>({ items, value, onChange, icons, wrap }: { items: readonly T[]; value: T; onChange: (v: T) => void; icons?: Partial<Record<T, IconName>>; wrap?: boolean }) {
  const c = useColors();
  return (
    <div style={{ display: 'flex', gap: 8, flexWrap: wrap ? 'wrap' : 'nowrap', overflowX: wrap ? 'visible' : 'auto', padding: '2px 0', scrollbarWidth: 'thin' }}>
      {items.map((it) => {
        const on = it === value;
        return (
          <button
            key={it}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(it)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, borderRadius: 10, padding: '0 12px', minHeight: 40, flexShrink: 0, whiteSpace: 'nowrap', cursor: 'pointer', font: 'inherit', fontWeight: 600, fontSize: 14, border: `1px solid ${on ? c.br : c.line}`, background: on ? c.br : c.bg, color: on ? '#fff' : c.ink }}>
            {!!icons?.[it] && <Icon name={icons[it]!} size={16} color={on ? '#fff' : c.ink} />}
            {it}
          </button>
        );
      })}
    </div>
  );
}

export type Tone = 'ok' | 'warn' | 'bad' | 'info' | 'mute';
export function Badge({ label, tone = 'mute' }: { label: string; tone?: Tone }) {
  const c = useColors();
  const col = tone === 'ok' ? c.ok : tone === 'warn' ? c.warn : tone === 'bad' ? c.bad : tone === 'info' ? c.br2 : c.mute;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, alignSelf: 'flex-start' }}>
      <span style={{ width: 6, height: 6, borderRadius: 3, background: col, flexShrink: 0 }} />
      <Txt size={12} w={600} color={col}>{label}</Txt>
    </span>
  );
}
export const toneOf = (st: string): Tone =>
  /paid|ok|completed|resolved|delivered|installed|active|settled|valid/i.test(st) ? 'ok'
  : /overdue|expired|bad|pending|cancel/i.test(st) ? 'bad'
  : /soon|warn|due|scheduled/i.test(st) ? 'warn' : 'info';

/** One row of a list. */
export function Item({ icon, title, sub, right, onPress, iconColor }: { icon?: IconName | string; title: string; sub?: string; right?: ReactNode; onPress?: () => void; iconColor?: string }) {
  const c = useColors();
  const body = (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: '12px 0', textAlign: 'left' }}>
      {!!icon && (
        <View style={{ width: 40, height: 40, borderRadius: 10, background: c.sf2, alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          <Icon name={icon} color={iconColor ?? c.mute} />
        </View>
      )}
      <View style={{ flex: 1 }}>
        <Txt w={700}>{title}</Txt>
        {!!sub && <Txt size={13} color={c.mute}>{sub}</Txt>}
      </View>
      {right}
    </View>
  );
  if (!onPress) return body;
  return <button type="button" onClick={onPress} style={{ all: 'unset', cursor: 'pointer', display: 'block', color: 'inherit' }}>{body}</button>;
}

export function Divider() {
  const c = useColors();
  return <div style={{ height: 1, background: c.line, flexShrink: 0 }} />;
}

type FieldProps = { label: string; value: string; onChangeText: (t: string) => void; placeholder?: string; multiline?: boolean; autoFocus?: boolean; maxLength?: number; inputMode?: 'numeric' | 'tel' | 'text'; uppercase?: boolean; onSubmit?: () => void; style?: Style };
export function Field({ label, value, onChangeText, placeholder, multiline, autoFocus, maxLength, inputMode, uppercase, onSubmit, style }: FieldProps) {
  const c = useColors();
  const [id] = useState(() => 'f' + Math.random().toString(36).slice(2, 8));
  const common = {
    id, value, placeholder, autoFocus, maxLength, inputMode,
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChangeText(e.target.value),
    style: { border: `1px solid ${c.line}`, borderRadius: 12, minHeight: 48, padding: '0 14px', font: 'inherit', fontWeight: 500, fontSize: 16, color: c.ink, background: c.bg, boxSizing: 'border-box' as const, width: '100%', textTransform: uppercase ? ('uppercase' as const) : undefined, ...style },
  };
  return (
    <View style={{ gap: 6 }}>
      <label htmlFor={id}><Txt w={600} size={14}>{label}</Txt></label>
      {multiline ? <textarea {...common} rows={3} /> : <input {...common} onKeyDown={(e) => e.key === 'Enter' && onSubmit?.()} />}
    </View>
  );
}

/** Progress through a list of steps. */
export function Steps({ steps, at }: { steps: string[]; at: number }) {
  const c = useColors();
  return (
    <View>
      {steps.map((s, i) => {
        const done = i <= at;
        return (
          <View key={s} style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start' }}>
            <View style={{ alignItems: 'center' }}>
              <div style={{ width: 18, height: 18, borderRadius: 9, boxSizing: 'border-box', background: done ? c.br : c.bg, border: `2px solid ${done ? c.br : c.line}`, marginTop: 2 }} />
              {i < steps.length - 1 && <div style={{ width: 2, height: 18, background: i < at ? c.br : c.line }} />}
            </View>
            <Txt w={i === at ? 800 : 500} color={done ? c.ink : c.mute}>{s}</Txt>
          </View>
        );
      })}
    </View>
  );
}

export function Row({ children, gap = 10, wrap, style }: { children: ReactNode; gap?: number; wrap?: boolean; style?: Style }) {
  return <View style={{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: wrap ? 'wrap' : 'nowrap', ...style }}>{children}</View>;
}

export function Empty({ text }: { text: string }) {
  const c = useColors();
  return <Txt color={c.mute} style={{ padding: '8px 0' }}>{text}</Txt>;
}
