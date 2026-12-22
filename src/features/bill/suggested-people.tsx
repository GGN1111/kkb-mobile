import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import type { Bill } from '@/lib/calc';
import { haptics } from '@/lib/haptics';
import { useBillStore } from '@/store/bill-store';
import { minTouchSize, spacing, useTheme } from '@/theme';

import { suggestPeople, type Suggestion } from './suggest-people';

const TYPE_LABELS = { regular: null, senior: 'Senior', pwd: 'PWD' };

/** One-tap adding of people from past food trips. */
export function SuggestedPeople({ bill }: { bill: Bill }) {
  const theme = useTheme();
  const trips = useBillStore((state) => state.trips);
  const addPerson = useBillStore((state) => state.addPerson);
  const { frequent, lastGroup } = suggestPeople(trips, bill.people);
  if (frequent.length === 0) return null;

  const add = (people: Suggestion[]) => {
    haptics.add();
    people.forEach(({ name, type }) => addPerson(name, type));
  };

  return (
    <View style={styles.section}>
      <AppText variant="strong">Add from past trips</AppText>
      <View style={styles.chips}>
        {frequent.map((person) => {
          const typeLabel = TYPE_LABELS[person.type];
          return (
            <Pressable
              key={person.name}
              accessibilityRole="button"
              accessibilityLabel={['Add ' + person.name, typeLabel].filter(Boolean).join(', ')}
              onPress={() => add([person])}
              style={({ pressed }) => [
                styles.chip,
                { backgroundColor: theme.surface, borderColor: theme.border },
                pressed && styles.pressed,
              ]}>
              <AppText variant="strong" style={styles.name}>
                + {person.name}
                {typeLabel && ` · ${typeLabel}`}
              </AppText>
            </Pressable>
          );
        })}
      </View>
      {lastGroup.length > 1 && (
        <Button
          label="Add all from last trip"
          variant="secondary"
          plus
          onPress={() => add(lastGroup)}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  chip: {
    minHeight: minTouchSize,
    maxWidth: '100%',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    borderWidth: 1.5,
    borderRadius: minTouchSize / 2,
  },
  pressed: { opacity: 0.6 },
  name: { flexShrink: 1 },
});
