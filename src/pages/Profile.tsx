import { useState } from 'react';
import { ROLES, STAFF, roleName } from '../data/catalog';
import { maskMobile } from '../logic';
import { useApp, useMe } from '../store';
import { toast } from '../ui/feedback';
import { Btn, Card, Chips, Field, Screen, Txt } from '../ui/kit';

const ALL = [...ROLES, ...STAFF];

export default function Profile() {
  const me = useMe();
  const updateProfile = useApp((s) => s.updateProfile);
  const [name, setName] = useState(me.name);
  const [area, setArea] = useState(me.area);
  const [role, setRole] = useState(roleName(me.role));

  const save = async () => {
    if (name.trim().length < 2) return toast('Enter your name.');
    const err = await updateProfile({ name: name.trim(), area: area.trim() || me.area, role: ALL.find((r) => r.name === role)?.id ?? me.role });
    toast(err ?? 'Saved');
  };

  return (
    <Screen title="Profile & settings" sub={maskMobile(me.mobile)}>
      <Card>
        <Field label="Name" value={name} onChangeText={setName} />
        <Field label="Area" value={area} onChangeText={setArea} />
        <Txt w={600} size={14}>Role (test build: switch to try every role)</Txt>
        <Chips wrap items={ALL.map((r) => r.name)} value={role} onChange={setRole} />
        <Btn label="Save" kind="pri" onPress={save} />
      </Card>
    </Screen>
  );
}
