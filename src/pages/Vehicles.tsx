import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { VCATS } from '../data/catalog';
import { health, num, vIcon } from '../logic';
import { useApp, useMe } from '../store';
import { report } from '../ui/feedback';
import { Badge, Btn, Card, Chips, Divider, Field, Item, Screen, View, toneOf } from '../ui/kit';

const CATS = VCATS.map((x) => x[0]);
const FUELS = ['Petrol', 'Diesel', 'CNG', 'Electric'] as const;

export default function Vehicles() {
  const go = useNavigate();
  const me = useMe();
  const addVehicle = useApp((s) => s.addVehicle);
  const [adding, setAdding] = useState(false);
  const [reg, setReg] = useState('');
  const [model, setModel] = useState('');
  const [cat, setCat] = useState(CATS[0]);
  const [fuel, setFuel] = useState<(typeof FUELS)[number]>('Petrol');
  const [year, setYear] = useState('');
  const [km, setKm] = useState('');

  const save = async () => {
    const y = Number(year);
    if (!model.trim()) return report('Enter the make and model.', '');
    if (!(y >= 1980 && y <= new Date().getFullYear())) return report('Enter a valid year of registration.', '');
    const commercial = !['Private car', 'Two-wheeler', 'EV car'].includes(cat);
    const ok = report(
      await addVehicle({ reg: reg.replace(/\s/g, '').toUpperCase(), model: model.trim(), cat, fuel, year: y, km: Number(km) || 0, use: commercial ? 'Commercial' : 'Private', ins: '—', puc: fuel === 'Electric' ? 'Not required' : '—', pucSt: fuel === 'Electric' ? 'ok' : 'warn' }),
      'Vehicle added',
    );
    if (ok) {
      setAdding(false);
      setReg(''); setModel(''); setYear(''); setKm('');
    }
  };

  return (
    <Screen title="My vehicles" sub={`${me.veh.length} vehicles`} right={!adding ? <Btn label="Add" icon="plus" kind="pri" small onPress={() => setAdding(true)} /> : undefined}>
      {adding && (
        <Card title="Add a vehicle">
          <Field label="Registration number" value={reg} onChangeText={setReg} uppercase placeholder="WB02AK4521" />
          <Field label="Make and model" value={model} onChangeText={setModel} placeholder="Maruti Suzuki Swift VXi" />
          <Chips items={CATS} value={cat} onChange={setCat} />
          <Chips items={FUELS} value={fuel} onChange={setFuel} />
          <Field label="Year" value={year} onChangeText={(t) => setYear(t.replace(/\D/g, '').slice(0, 4))} inputMode="numeric" placeholder="2022" />
          <Field label="Odometer (km)" value={km} onChangeText={(t) => setKm(t.replace(/\D/g, ''))} inputMode="numeric" placeholder="15000" />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Btn label="Cancel" onPress={() => setAdding(false)} style={{ flex: 1 }} />
            <Btn label="Save" kind="pri" onPress={save} style={{ flex: 1 }} />
          </View>
        </Card>
      )}
      <Card>
        {me.veh.map((v, i) => {
          const h = health(v);
          return (
            <View key={v.reg}>
              {i > 0 && <Divider />}
              <Item
                icon={vIcon(v)}
                title={v.reg}
                sub={`${v.model}\n${v.fuel} · ${num(v.km)} km`}
                onPress={() => go(`/vehicle/${v.reg}`)}
                right={<Badge label={`${h}`} tone={h >= 80 ? 'ok' : h >= 60 ? 'warn' : 'bad'} />}
              />
              {v.pucSt !== 'ok' && <View style={{ paddingLeft: 52, paddingBottom: 8 }}><Badge label={`PUC: ${v.puc}`} tone={toneOf(v.pucSt)} /></View>}
            </View>
          );
        })}
      </Card>
    </Screen>
  );
}
