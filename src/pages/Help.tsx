import { FAQ } from '../data/catalog';
import { Card, Divider, Screen, Txt, View } from '../ui/kit';
import { useColors } from '../ui/theme';

export default function Help() {
  const c = useColors();
  return (
    <Screen title="Help & support">
      {FAQ.map(([topic, qs]) => (
        <Card key={topic} title={topic}>
          {qs.map(([q, a], i) => (
            <View key={q} style={{ gap: 4 }}>
              {i > 0 && <Divider />}
              <Txt w={700}>{q}</Txt>
              <Txt color={c.mute}>{a}</Txt>
            </View>
          ))}
        </Card>
      ))}
    </Screen>
  );
}
