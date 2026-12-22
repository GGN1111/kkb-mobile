import { useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { EmptyState } from '@/components/empty-state';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { TextField } from '@/components/text-field';
import { findNameProblem } from '@/features/bill/find-name-problem';
import { PersonRow } from '@/features/bill/person-row';
import { SuggestedPeople } from '@/features/bill/suggested-people';
import { withBill } from '@/features/bill/with-bill';
import type { Bill } from '@/lib/calc';
import { haptics } from '@/lib/haptics';
import { useBillStore } from '@/store/bill-store';
import { spacing } from '@/theme';

function PeopleScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const addPerson = useBillStore((state) => state.addPerson);
  const inputRef = useRef<TextInputInstance>(null);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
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
          message="Add everyone who ate, including yourself. Tap a name to mark a Senior or PWD, so they get their discount."
        />
      ) : (
        <View style={styles.list}>
          <View>
            <AppText variant="heading">
              {count === 1 ? '1 person' : `${count} people`} in the barkada
            </AppText>
            <AppText variant="muted">Tap a name to rename, set a discount, or remove.</AppText>
          </View>
          <Sheet>
            {bill.people.map((person, index) => (
              <PersonRow
                key={person.id}
                person={person}
                index={index}
                bill={bill}
                isOpen={openId === person.id}
                onToggle={() => setOpenId(openId === person.id ? null : person.id)}
              />
            ))}
          </Sheet>
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  add: { gap: spacing.sm },
  list: { gap: spacing.sm },
});

export default withBill(PeopleScreen);
