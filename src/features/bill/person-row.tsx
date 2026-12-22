import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { SegmentedControl } from '@/components/option-group';
import { TextField } from '@/components/text-field';
import { TrashButton } from '@/components/trash-button';
import type { Bill, Person } from '@/lib/calc';
import { confirmDelete } from '@/lib/confirm';
import { haptics } from '@/lib/haptics';
import { useBillStore } from '@/store/bill-store';
import { minTouchSize, spacing, useTheme } from '@/theme';

import { DINER_TYPES, DISCOUNT_LABELS } from './diner-types';
import { findNameProblem } from './find-name-problem';

interface Props {
  person: Person;
  index: number;
  bill: Bill;
  isOpen: boolean;
  onToggle: () => void;
}

/** One friend, which opens to rename them, set a discount, or remove them. */
export function PersonRow({ person, index, bill, isOpen, onToggle }: Props) {
  const theme = useTheme();
  const discount = DISCOUNT_LABELS[person.type];

  return (
    <View style={styles.person}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={['Edit ' + person.name, discount].filter(Boolean).join(', ')}
        accessibilityState={{ expanded: isOpen }}
        aria-expanded={isOpen}
        onPress={() => {
          haptics.select();
          onToggle();
        }}
        style={styles.header}>
        <Avatar name={person.name} index={index} size={40} />
        <AppText variant="strong" style={styles.name}>
          {person.name}
        </AppText>
        {discount && (
          <View style={[styles.tag, { backgroundColor: theme.okSurface }]}>
            <AppText variant="muted" style={{ color: theme.text }}>
              {discount}
            </AppText>
          </View>
        )}
        <AppText variant="muted" style={styles.arrow}>
          {isOpen ? '▴' : '▾'}
        </AppText>
      </Pressable>
      {isOpen && <PersonEditor person={person} bill={bill} />}
    </View>
  );
}

function PersonEditor({ person, bill }: { person: Person; bill: Bill }) {
  const updatePerson = useBillStore((state) => state.updatePerson);
  const removePerson = useBillStore((state) => state.removePerson);
  const [name, setName] = useState(person.name);
  const others = bill.people.filter(({ id }) => id !== person.id);

  const remove = () => {
    if (!bill.items.some((item) => item.shares[person.id] !== undefined)) {
      haptics.delete();
      removePerson(person.id);
      return;
    }
    confirmDelete({
      title: `Remove ${person.name}?`,
      message: 'They will also be removed from the items they shared.',
      confirmLabel: 'Remove',
      onConfirm: () => removePerson(person.id),
    });
  };

  return (
    <Animated.View entering={FadeIn.duration(220)} style={styles.editor}>
      <View style={styles.nameRow}>
        <View style={styles.name}>
          <TextField
            label={`Name of ${person.name}`}
            hideLabel
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (!findNameProblem(text, others)) updatePerson(person.id, { name: text.trim() });
            }}
            onBlur={() => setName(person.name)}
            autoCapitalize="words"
            autoCorrect={false}
            maxLength={40}
            error={findNameProblem(name, others)}
          />
        </View>
        <TrashButton accessibilityLabel={`Remove ${person.name}`} onPress={remove} />
      </View>
      <SegmentedControl
        label={`Discount for ${person.name}`}
        options={DINER_TYPES}
        value={person.type}
        onChange={(type) => updatePerson(person.id, { type })}
      />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  person: { gap: spacing.md },
  header: {
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    // Reaches into the sheet row's padding, so the whole row can be tapped.
    marginVertical: -spacing.sm,
  },
  name: { flex: 1 },
  arrow: { fontSize: 22, lineHeight: 26 },
  tag: { paddingHorizontal: 10, paddingVertical: 2, borderRadius: 12 },
  editor: { gap: spacing.sm },
  nameRow: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs },
});
