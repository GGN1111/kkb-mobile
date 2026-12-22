import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { OptionGroup } from '@/components/option-group';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { withBill } from '@/features/bill/with-bill';
import type { Bill, Person } from '@/lib/calc';
import { confirmDelete } from '@/lib/confirm';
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

  /** Returns false when the typed name cannot be used. */
  const addTypedName = () => {
    const problem = findNameProblem(name, bill.people);
    setError(problem);
    if (problem) return false;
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
    <Screen description="Who is splitting this bill?">
      <TextField
        ref={inputRef}
        label="Name"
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
        variant="secondary"
        onPress={() => {
          addTypedName();
          inputRef.current?.focus();
        }}
      />
      {bill.people.map((person) => (
        <PersonCard key={person.id} person={person} bill={bill} />
      ))}
      <Button
        label="Next: Items"
        disabled={bill.people.length === 0 && !name.trim()}
        onPress={goNext}
      />
    </Screen>
  );
}

function PersonCard({ person, bill }: { person: Person; bill: Bill }) {
  const updatePerson = useBillStore((state) => state.updatePerson);
  const removePerson = useBillStore((state) => state.removePerson);
  const [name, setName] = useState(person.name);
  const others = bill.people.filter(({ id }) => id !== person.id);
  const error = findNameProblem(name, others);

  const remove = () => {
    if (!bill.items.some((item) => item.shares[person.id] !== undefined)) {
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
    <Card>
      <View style={styles.row}>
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
            error={error}
          />
        </View>
        <Button
          label="Remove"
          accessibilityLabel={`Remove ${person.name}`}
          variant="danger"
          onPress={remove}
        />
      </View>
      <OptionGroup
        label={`Discount for ${person.name}`}
        hideLabel
        direction="row"
        options={DINER_TYPES}
        value={person.type}
        onChange={(type) => updatePerson(person.id, { type })}
      />
    </Card>
  );
}

function findNameProblem(name: string, others: Person[]): string | null {
  const normalized = name.trim().toLowerCase();
  if (!normalized) return 'Enter a name.';
  const isTaken = others.some((person) => person.name.toLowerCase() === normalized);
  return isTaken ? 'That name is already used. Add an initial to tell them apart.' : null;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: spacing.sm },
  name: { flex: 1 },
});

export default withBill(PeopleScreen);
