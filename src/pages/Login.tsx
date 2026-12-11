import { useState } from 'react';
import { GROUPS, ROLES } from '../data/catalog';
import { maskMobile } from '../logic';
import { useApp } from '../store';
import { toast } from '../ui/feedback';
import { Btn, Card, Field, Icon, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

type Step = 'mobile' | 'otp' | 'profile';

export default function Login() {
  const c = useColors();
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

  return (
    <View style={{ paddingBottom: 40 }}>
      <View style={{ background: c.br, padding: '28px 20px', gap: 10 }}>
        <img src="/icon.png" alt="" width={64} height={64} style={{ borderRadius: 16, background: '#fff' }} />
        <Txt size={34} w={800} color="#fff">eVaahan</Txt>
        <Txt color="#ffffffdd">Every vehicle need in one app: wallet, service, parts, FASTag, roadside help and more.</Txt>
      </View>

      <View style={{ padding: 16, gap: 14, maxWidth: 560, width: '100%', alignSelf: 'center' }}>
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
            <Txt size={18} w={800}>What do you do?</Txt>
            {/* Staff roles (admin, executive) are not self-serve: they are given by an admin. */}
            {GROUPS.filter((g) => g !== 'eVaahan staff').map((g) => (
              <View key={g} style={{ gap: 8 }}>
                <Txt w={700} color={c.mute} size={13}>{g}</Txt>
                {ROLES.filter((r) => r.group === g).map((r) => {
                  const on = r.id === role;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      role="radio"
                      aria-checked={on}
                      onClick={() => setRole(r.id)}
                      style={{ all: 'unset', cursor: 'pointer', display: 'flex', flexDirection: 'column', boxSizing: 'border-box', border: `${on ? 2 : 1}px solid ${on ? c.br : c.line}`, borderRadius: 14, padding: on ? 11 : 12, background: on ? c.sf : c.bg }}>
                      <Txt w={700}>{r.name}</Txt>
                      <Txt size={13} color={c.mute}>{r.desc}</Txt>
                    </button>
                  );
                })}
              </View>
            ))}
            {ErrLine}
            <Btn label="Create account" kind="pri" onPress={finish} disabled={name.trim().length < 2 || busy} />
          </>
        )}
        <Txt size={12} color={c.mute} style={{ textAlign: 'center' }}>Sample data for testing. Payments are simulated; no real money moves.</Txt>
      </View>
    </View>
  );
}
