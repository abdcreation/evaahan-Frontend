import { OSTEPS } from '../data/catalog';
import { inr } from '../logic';
import { useApp, useMe } from '../store';
import { confirm, report } from '../ui/feedback';
import { Badge, Btn, Card, Empty, Screen, Steps, Txt } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function Orders() {
  const c = useColors();
  const me = useMe();
  const orders = useApp((s) => s.orders);
  const cancelOrder = useApp((s) => s.cancelOrder);

  return (
    <Screen title="My orders">
      {orders.length === 0 && <Empty text="No orders yet." />}
      {orders.map((o) => {
        const steps = OSTEPS[o.mode];
        return (
          <Card key={o.id} title={o.n} right={<Badge label={o.cancelled ? 'Cancelled' : steps[o.step]} tone={o.cancelled ? 'bad' : o.step === steps.length - 1 ? 'ok' : 'info'} />}>
            <Txt size={13} color={c.mute}>
              {o.code} · {o.created} · qty {o.qty} · for {o.veh} · seller {o.seller}
              {o.mode !== 'Self' ? ` · fitting by ${o.who}` : ''}
            </Txt>
            <Txt w={700}>Paid {inr(o.paid)}{o.discount ? ` (after ${inr(o.discount)} off)` : ''}</Txt>
            {!o.cancelled && <Steps steps={steps} at={o.step} />}
            {!o.cancelled && o.step === 0 && (
              <Btn
                label="Cancel order"
                onPress={() =>
                  confirm({
                    title: 'Cancel this order?',
                    body: `${inr(o.paid)} goes back to your wallet.`,
                    ok: 'Cancel order',
                    danger: true,
                    onOk: async () => { report(await cancelOrder(o.id), `Refunded ${inr(o.paid)}`); },
                  })
                }
              />
            )}
            {o.cancelled && <Txt size={13} color={c.mute}>Refunded {inr(o.paid)} to your wallet.</Txt>}
          </Card>
        );
      })}
    </Screen>
  );
}
