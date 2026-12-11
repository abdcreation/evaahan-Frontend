import { useState } from 'react';
import { inr } from '../logic';
import { useApp, useMe } from '../store';
import { confirm, report } from '../ui/feedback';
import { Btn, Card, Chips, Divider, Field, Item, Row, Screen, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

const VIA = ['UPI', 'Debit card', 'Net banking'] as const;
type Mode = 'none' | 'add' | 'send';

export default function Wallet() {
  const c = useColors();
  const me = useMe();
  const { addMoney, sendMoney } = useApp();
  const [mode, setMode] = useState<Mode>('none');
  const [amt, setAmt] = useState('');
  const [to, setTo] = useState('');
  const [via, setVia] = useState<(typeof VIA)[number]>('UPI');
  const n = Number(amt);

  const done = () => { setMode('none'); setAmt(''); setTo(''); };
  const add = async () => { if (report(await addMoney(n, via), `${inr(n)} added`)) done(); };
  const send = () =>
    confirm({
      title: `Send ${inr(n)} to ${to.trim()}?`,
      body: 'Check the mobile number. Money sent to the wrong person cannot be pulled back by eVaahan.',
      ok: 'Send',
      onOk: async () => { if (report(await sendMoney(to, n), `${inr(n)} sent`)) done(); },
    });

  return (
    <Screen title="Wallet & UPI" sub="Test build: adding money is simulated">
      <Card tone="br">
        <Txt color="#ffffffcc" w={600}>Balance</Txt>
        <Txt size={34} w={800} color="#fff">{inr(me.bal)}</Txt>
        <Row>
          <Btn label="Add money" icon="plus" small onPress={() => setMode('add')} />
          <Btn label="Send" icon="send" small onPress={() => setMode('send')} />
        </Row>
      </Card>

      {mode !== 'none' && (
        <Card title={mode === 'add' ? 'Add money' : 'Send money'}>
          {mode === 'send' && <Field label="Mobile number of an eVaahan user" value={to} onChangeText={(t) => setTo(t.replace(/\D/g, '').slice(0, 10))} inputMode="tel" placeholder="98xxxxxxxx" />}
          <Field label="Amount (₹)" value={amt} onChangeText={(t) => setAmt(t.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" placeholder="500" />
          <Chips items={['500', '1000', '2000', '5000']} value={amt} onChange={setAmt} />
          {mode === 'add' && <Chips items={VIA} value={via} onChange={setVia} />}
          <Row>
            <Btn label="Cancel" onPress={done} style={{ flex: 1 }} />
            <Btn label={mode === 'add' ? 'Add' : 'Continue'} kind="pri" onPress={mode === 'add' ? add : send} style={{ flex: 1 }} disabled={!n} />
          </Row>
        </Card>
      )}

      <Card title="Recent transactions">
        {me.tx.slice(0, 40).map((t, i) => (
          <View key={t.id}>
            {i > 0 && <Divider />}
            <Item
              icon={t.amt > 0 ? 'plus' : 'send'}
              iconColor={t.amt > 0 ? c.ok : c.br2}
              title={t.label}
              sub={t.date}
              right={<Txt w={800} color={t.amt > 0 ? c.ok : c.ink}>{t.amt > 0 ? '+' : '−'}{inr(Math.abs(t.amt))}</Txt>}
            />
          </View>
        ))}
      </Card>
    </Screen>
  );
}
