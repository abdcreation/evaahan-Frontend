import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { GARS, RSTEPS } from '../data/catalog';
import { dueText, inr, schedule } from '../logic';
import { useApp, useMe } from '../store';
import { confirm, report } from '../ui/feedback';
import { Badge, Btn, Card, Chips, Divider, Empty, Field, Item, Row, Screen, Steps, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

const MODES = ['Pickup & drop', 'Visit garage', 'Doorstep'] as const;

export default function Service() {
  const c = useColors();
  const [params] = useSearchParams();
  const pReg = params.get('reg');
  const me = useMe();
  const allJobs = useApp((s) => s.jobs);
  const { requestService, approveEstimate } = useApp();
  const [reg, setReg] = useState(pReg && me.veh.some((v) => v.reg === pReg) ? pReg : me.veh[0]?.reg ?? '');
  const [task, setTask] = useState('');
  const [garage, setGarage] = useState(GARS[0].n);
  const [mode, setMode] = useState<(typeof MODES)[number]>('Pickup & drop');

  const v = me.veh.find((x) => x.reg === reg);
  const due = v ? schedule(v).filter((x) => x.st !== 'OK') : [];
  const jobs = allJobs;
  const g = GARS.find((x) => x.n === garage)!;

  const submit = async () => {
    if (report(await requestService(reg, task, garage, mode), `Request sent to ${garage}`)) setTask('');
  };

  return (
    <Screen title="Maintenance & service">
      {jobs.length > 0 && (
        <Card title="My service requests">
          {jobs.map((j, i) => {
            const total = j.est?.reduce((s, [, x]) => s + x, 0) ?? 0;
            return (
              <View key={j.id} style={{ gap: 8 }}>
                {i > 0 && <Divider />}
                <Row style={{ justifyContent: 'space-between' }}>
                  <Txt w={800} style={{ flex: 1 }}>{j.task}</Txt>
                  <Badge label={RSTEPS[j.step]} tone={j.step === 5 ? 'ok' : j.step === 2 ? 'warn' : 'info'} />
                </Row>
                <Txt size={13} color={c.mute}>{j.code} · {j.v} · {j.garage} · {j.mode}</Txt>
                {j.step === 2 && j.est && (
                  <Card tone="sf">
                    <Txt w={800}>Estimate from {j.garage}</Txt>
                    {j.est.map(([n, x]) => (
                      <Row key={n} style={{ justifyContent: 'space-between' }}>
                        <Txt style={{ flex: 1 }}>{n}</Txt>
                        <Txt w={600}>{inr(x)}</Txt>
                      </Row>
                    ))}
                    <Divider />
                    <Row style={{ justifyContent: 'space-between' }}>
                      <Txt w={800}>Total</Txt>
                      <Txt w={800}>{inr(total)}</Txt>
                    </Row>
                    <Btn
                      label={`Approve and pay ${inr(total)}`}
                      kind="pri"
                      onPress={() => confirm({ title: `Pay ${inr(total)}?`, body: `From your wallet (balance ${inr(me.bal)}). Work starts after payment.`, ok: 'Approve & pay', onOk: async () => { report(await approveEstimate(j.id), 'Estimate approved. Work has started.'); } })}
                    />
                  </Card>
                )}
                {j.step !== 2 && <Steps steps={RSTEPS} at={j.step} />}
                {j.step < 2 && <Txt size={13} color={c.mute}>Waiting for {j.garage}. They see this request on their desk.</Txt>}
              </View>
            );
          })}
        </Card>
      )}

      <Card title="Book a service">
        <Chips items={me.veh.map((x) => x.reg)} value={reg} onChange={setReg} />
        {!!v && <Txt color={c.mute}>{v.model}</Txt>}
        {due.length > 0 && (
          <>
            <Txt w={700}>Due now (click to add)</Txt>
            {due.slice(0, 5).map((x) => (
              <Item
                key={x.n}
                icon="wrench"
                iconColor={x.st === 'Overdue' ? c.bad : c.warn}
                title={x.n}
                sub={`${dueText(x)}${x.c ? ' · about ' + inr(x.c) : ''}`}
                onPress={() => setTask((t) => (t.includes(x.n) ? t : t ? `${t}, ${x.n}` : x.n))}
              />
            ))}
          </>
        )}
        <Field label="What needs doing?" value={task} onChangeText={setTask} placeholder="Periodic service, strange noise from brakes…" multiline style={{ minHeight: 70, paddingTop: 12 }} />
        <Txt w={700}>Garage</Txt>
        <Chips items={GARS.map((x) => x.n)} value={garage} onChange={setGarage} />
        <Txt size={13} color={c.mute}>{g.a} · {g.km} km · ★ {g.r}</Txt>
        <Chips items={MODES} value={mode} onChange={setMode} />
        <Btn label="Send request" kind="pri" onPress={submit} disabled={!task.trim() || !v} />
        <Txt size={13} color={c.mute}>No payment now. The garage sends an estimate; you approve it before any work starts.</Txt>
      </Card>

      <Card title="Past services">
        {me.maint.length === 0 && <Empty text="No records yet." />}
        {me.maint.slice(0, 12).map((m, i) => (
          <Item key={i} icon="clip" title={m.s} sub={`${m.v} · ${m.d} · ${m.g}${m.c ? ' · ' + inr(m.c) : ''}`} right={<Badge label={m.st} tone={m.st === 'Completed' ? 'ok' : m.st === 'Overdue' ? 'bad' : 'warn'} />} />
        ))}
      </Card>
    </Screen>
  );
}
