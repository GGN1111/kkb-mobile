import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { SegmentedControl } from '@/components/option-group';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { SuggestedPeople } from '@/features/bill/suggested-people';
import { withBill } from '@/features/bill/with-bill';
import type { Bill, Person } from '@/lib/calc';
import { confirmDelete } from '@/lib/confirm';
import { haptics } from '@/lib/haptics';
import { useBillStore } from '@/store/bill-store';
import { spacing } from '@/theme';

const DINER_TYPES = [
  { value: 'regular', label: 'Regular' },
  { value: 'senior', label: 'Senior' },
  { value: 'pwd', label: 'PWD' },
] as const;

function PeopleScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const addPerson = useBillStore((state) => state.addPerson);
  const inputRef = useRef<TextInputInstance>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const count = bill.people.length;

  /** Returns false when the typed name cannot be used. */
  const addTypedName = () => {
    const problem = findNameProblem(name, bill.people);
    setError(problem);
    if (problem) return false;
    haptics.add();
    addPerson(name.trim());
    setName('');
    return true;
  };

  const goNext = () => {
    // A name typed but not yet added is easy to miss, so include it.
    if (name.trim() && !addTypedName()) return;
    router.push('/bill/items');
  };

  return (
    <Screen
      footer={
        <Button label="Next: Food" disabled={count === 0 && !name.trim()} onPress={goNext} />
      }>
      <View style={styles.add}>
        <TextField
          ref={inputRef}
          label="Who's splitting the bill?"
          placeholder="Name"
          value={name}
          onChangeText={(text) => {
            setName(text);
            setError(null);
          }}
          onSubmitEditing={addTypedName}
          submitBehavior="submit"
          returnKeyType="done"
          autoCapitalize="words"
          autoCorrect={false}
          maxLength={40}
          error={error}
        />
        <Button
          label="Add person"
          variant="accent"
          plus
          onPress={() => {
            addTypedName();
            inputRef.current?.focus();
          }}
        />
      </View>
      <SuggestedPeople bill={bill} />
      {count === 0 ? (
        <EmptyState
          title="Sino'ng kasama?"
          message="Add everyone who ate, including yourself. Mark anyone with a Senior or PWD ID so they get their discount."
        />
      ) : (
        <View style={styles.list}>
          <AppText variant="heading">
            {count === 1 ? '1 person' : `${count} people`} in the barkada
          </AppText>
          <Sheet>
            {bill.people.map((person, index) => (
              <PersonRow key={person.id} person={person} index={index} bill={bill} />
            ))}
          </Sheet>
        </View>
      )}
    </Screen>
  );
}

function PersonRow({ person, index, bill }: { person: Person; index: number; bill: Bill }) {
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
    <View style={styles.person}>
      <View style={styles.nameRow}>
        <Avatar name={person.name} index={index} size={40} />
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
        <Button
          label="Remove"
          accessibilityLabel={`Remove ${person.name}`}
          variant="danger"
          onPress={remove}
        />
      </View>
      <SegmentedControl
        label={`Discount for ${person.name}`}
        options={DINER_TYPES}
        value={person.type}
        onChange={(type) => updatePerson(person.id, { type })}
      />
    </View>
  );
}

function findNameProblem(name: string, others: Person[]): string | null {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return 'Enter a name.';
  const isTaken = others.some((person) => person.name.toLowerCase() === normalized);
  return isTaken ? 'That name is already used. Add an initial to tell them apart.' : null;
}

const styles = StyleSheet.create({
  add: { gap: spacing.sm },
  list: { gap: spacing.sm },
  person: { gap: spacing.sm },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  name: { flex: 1 },
});

export default withBill(PeopleScreen);
