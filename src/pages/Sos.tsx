import { useState } from 'react';
import { PLANS, RSA_GROUPS, RSA_SERVICES, RSA_STEPS, type RsaService } from '../data/catalog';
import { inr } from '../logic';
import { useApp, useMe } from '../store';
import { confirm, report } from '../ui/feedback';
import { Badge, Btn, Card, Chips, Divider, Item, Row, Screen, Steps, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

const call = (n: string) => { window.location.href = 'tel:' + n; };

export default function Sos() {
  const c = useColors();
  const me = useMe();
  const open = useApp((s) => s.sos.find((x) => x.step < 4));
  const { requestSos, cancelSos, buyPlan } = useApp();
  const [group, setGroup] = useState(RSA_GROUPS[0].g);
  const [svc, setSvc] = useState<RsaService | null>(null);
  const [opt, setOpt] = useState('');
  const [reg, setReg] = useState(me.veh[0]?.reg ?? '');

  const pick = (s: RsaService) => { setSvc(s); setOpt(s.o[0]); };
  const fee = svc ? (me.rsaPlan && svc.p > 0 ? 0 : svc.p) : 0;
  const send = () => {
    if (!svc) return;
    confirm({
      title: `Request ${svc.n}?`,
      body: `${opt} · ${reg} · ${me.area}. ${fee ? `${inr(fee)} is paid from your wallet now and refunded in full if you cancel before the partner sets off.` : me.rsaPlan && svc.p ? `Covered by your ${me.rsaPlan} plan.` : 'No call-out charge.'}`,
      ok: 'Send for help',
      danger: true,
      onOk: async () => { if (report(await requestSos(svc.n, opt, reg, svc.p, svc.eta), 'Request sent to the eVaahan desk')) setSvc(null); },
    });
  };

  return (
    <Screen>
      <Card tone="sos">
        <Txt size={18} w={800} color="#fff">Someone hurt or in danger?</Txt>
        <Txt color="#fff">Call emergency services first. Then request help below.</Txt>
        <Row wrap>
          <Btn label="Call 112" icon="sos" onPress={() => call('112')} />
          <Btn label="Ambulance 108" icon="plus" onPress={() => call('108')} />
        </Row>
      </Card>

      {open ? (
        <Card title={open.service} right={<Badge label={RSA_STEPS[open.step]} tone="warn" />}>
          <Txt color={c.mute}>{open.code} · {open.option} · {open.v} · {open.area}</Txt>
          {!!open.partner && <Txt w={700}>Partner: {open.partner}</Txt>}
          <Txt>Expected in about {open.eta} minutes. {open.fee ? `Paid ${inr(open.fee)}.` : ''}</Txt>
          <Steps steps={RSA_STEPS} at={open.step} />
          {open.step < 3 && (
            <Btn
              label="Cancel request"
              onPress={() =>
                confirm({
                  title: 'Cancel roadside request?',
                  body: open.step < 2 ? `You get ${inr(open.fee)} back.` : 'The partner is already on the way, so the call-out charge is not refunded.',
                  ok: 'Cancel request',
                  danger: true,
                  onOk: async () => { report(await cancelSos(open.id), 'Request cancelled'); },
                })
              }
            />
          )}
        </Card>
      ) : (
        <>
          <Txt size={20} w={800}>What happened?</Txt>
          <Chips items={RSA_GROUPS.map((g) => g.g)} value={group} onChange={(g) => { setGroup(g); setSvc(null); }} />
          <Card>
            {RSA_SERVICES.filter((s) => s.g === group).map((s, i) => (
              <View key={s.n}>
                {i > 0 && <Divider />}
                <Item icon={s.ic} title={s.n} sub={`${s.p ? inr(s.p) : 'Free'} · about ${s.eta || '—'} min`} onPress={() => pick(s)} right={svc?.n === s.n ? <Badge label="Selected" tone="info" /> : undefined} />
              </View>
            ))}
          </Card>
          {svc && (
            <Card title={svc.n}>
              <Chips items={svc.o} value={opt} onChange={setOpt} />
              <Chips items={me.veh.map((v) => v.reg)} value={reg} onChange={setReg} />
              <Txt color={c.mute}>Location: {me.area}</Txt>
              <Btn label={fee ? `Request help · ${inr(fee)}` : 'Request help'} kind="sos" icon="sos" onPress={send} />
            </Card>
          )}
        </>
      )}

      <Card title="Roadside plan" right={me.rsaPlan ? <Badge label={me.rsaPlan} tone="ok" /> : undefined}>
        {PLANS.map(([n, p, d]) => (
          <Item
            key={n}
            icon="shield"
            title={`${n} · ${inr(p)}/year`}
            sub={d}
            right={!me.rsaPlan ? <Btn label="Buy" small onPress={() => confirm({ title: `Buy ${n} for ${inr(p)}?`, body: 'Paid from your wallet. Covers call-out charges for a year.', ok: 'Buy plan', onOk: async () => { report(await buyPlan(n, p), `${n} plan active`); } })} /> : undefined}
          />
        ))}
      </Card>

      <Card title="Emergency contacts">
        {me.econ.map(([n, m]) => <Item key={n} icon="user" title={n} sub={m} />)}
        <Txt size={13} color={c.mute}>They are told when you raise an accident or safety request (when the backend is connected).</Txt>
      </Card>
    </Screen>
  );
}
