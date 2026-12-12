import { useState } from 'react';
import { ROLES, STAFF } from '../data/catalog';
import { maskMobile } from '../logic';
import { useApp } from '../store';
import { toast } from '../ui/feedback';
import { Btn, Card, Chips, Field, Icon, Txt, View } from '../ui/kit';
import { useWide } from '../ui/responsive';
import { useColors } from '../ui/theme';
import { Intro } from '../ui/Intro';

type Step = 'mobile' | 'otp' | 'profile';
const ALL = [...ROLES, ...STAFF];
let introSeen = false; // once per app start, not again after signing out

export default function Login() {
  const c = useColors();
  const wide = useWide();
  const { requestOtp, verifyOtp, createAccount, otp } = useApp();
  const [step, setStep] = useState<Step>(otp ? 'otp' : 'mobile');
  const [mobile, setMobile] = useState(otp?.mobile ?? '');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('owner');
  const [formErr, setFormErr] = useState('');
  const fail = (msg: string) => { setFormErr(msg); toast(msg); };
  const ErrLine = formErr ? <Txt size={14} color={c.bad}>{formErr}</Txt> : null;

  const [busy, setBusy] = useState(false);
  const send = async () => {
    setBusy(true);
    const err = await requestOtp(mobile);
    setBusy(false);
    if (err) return fail(err);
    setFormErr('');
    setCode('');
    setStep('otp');
  };
  const verify = async () => {
    setBusy(true);
    const r = await verifyOtp(code);
    setBusy(false);
    if (r === 'new') { setFormErr(''); setStep('profile'); }
    else if (r !== 'ok') fail(r);
  };
  const finish = async () => {
    setBusy(true);
    const err = await createAccount(name, role);
    setBusy(false);
    if (err) fail(err);
  };

  // 'play': intro only; 'leave': intro fading while sign-in slides in; 'done': sign-in only
  const [intro, setIntro] = useState<'play' | 'leave' | 'done'>(introSeen ? 'done' : 'play');
  const [animate] = useState(!introSeen);
  const overlay = intro === 'done' ? null : (
    <Intro onLeave={() => { introSeen = true; setIntro('leave'); }} onDone={() => setIntro('done')} />
  );
  // The form is mounted only after the intro, so its autofocus does not open the keyboard behind it.
  if (intro === 'play') return overlay;

  return (
    <>
    {overlay}
    <View className={animate ? 'login-enter' : undefined} style={wide ? { flexDirection: 'row', minHeight: '100dvh' } : { paddingBottom: 40 }}>
      <View className="login-brand" style={wide ? { background: c.br, padding: 56, gap: 14, justifyContent: 'center', width: '42%', position: 'sticky', top: 0, height: '100dvh' } : { background: c.br, padding: '28px 20px', gap: 10 }}>
        <img src="/logo.png" alt="eVaahan, powered by Leantra Solutions Private Limited" width={170} height={72} style={{ borderRadius: 14, background: '#fff', padding: '8px 12px', objectFit: 'contain', boxSizing: 'content-box', alignSelf: 'flex-start' }} />
        <Txt color="#ffffffdd">Every vehicle need in one app: wallet, service, parts, FASTag, roadside help and more.</Txt>
      </View>

      <View className="login-form" style={wide ? { padding: 40,gap: 14, maxWidth: 640, width: '100%', margin: 'auto', flex: 1 } : { padding: 16, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
        {(step === 'mobile' || (step === 'otp' && !otp)) && (
          <Card title="Sign in or create an account">
            <Field label="Mobile number" value={mobile} onChangeText={(t) => setMobile(t.replace(/\D/g, '').slice(0, 10))} inputMode="tel" placeholder="10-digit number" autoFocus maxLength={10} onSubmit={send} />
            <Btn label="Get code" kind="pri" onPress={send} disabled={mobile.length !== 10 || busy} />
          </Card>
        )}

        {step === 'otp' && otp && (
          <Card title={`Enter the code sent to ${maskMobile(otp.mobile)}`}>
            {otp.code ? (
              <View style={{ background: c.sf, borderRadius: 12, padding: 12, flexDirection: 'row', gap: 10 }}>
                <Icon name="info" color={c.br2} />
                <Txt size={14} style={{ flex: 1 }}>
                  Test build: the server returns the code instead of sending an SMS. Your code is <Txt w={800} size={14}>{otp.code}</Txt>.
                </Txt>
              </View>
            ) : (
              <Txt size={14} color={c.mute}>We sent a 6-digit code by SMS. It is valid for 5 minutes.</Txt>
            )}
            <Field label="6-digit code" value={code} onChangeText={(t) => { setFormErr(''); setCode(t.replace(/\D/g, '').slice(0, 6)); }} inputMode="numeric" maxLength={6} autoFocus onSubmit={verify} />
            {ErrLine}
            <Btn label="Verify" kind="pri" onPress={verify} disabled={code.length !== 6 || busy} />
            <Btn label="Change number" kind="ghost" onPress={() => setStep('mobile')} />
          </Card>
        )}

        {step === 'profile' && (
          <>
            <Card title="Tell us about you">
              <Field label="Your name" value={name} onChangeText={setName} placeholder="Full name" autoFocus />
            </Card>
            <Card title="What do you do?">
              <Chips wrap items={ALL.map((r) => r.name)} value={ALL.find((r) => r.id === role)?.name ?? ''} onChange={(n) => setRole(ALL.find((r) => r.name === n)?.id ?? 'owner')} />
              <Txt size={13} color={c.mute}>{ALL.find((r) => r.id === role)?.desc}</Txt>
            </Card>
            {ErrLine}
            <Btn label="Create account" kind="pri" onPress={finish} disabled={name.trim().length < 2 || busy} />
          </>
        )}
        <Txt size={12} color={c.mute} style={{ textAlign: 'center' }}>Sample data for testing. Payments are simulated; no real money moves.</Txt>
      </View>
    </View>
    </>
  );
}
