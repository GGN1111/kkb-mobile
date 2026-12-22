import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { ButtonRow } from '@/components/button-row';
import { Notice } from '@/components/notice';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { Stepper } from '@/components/stepper';
import { TextField } from '@/components/text-field';
import { ToggleRow } from '@/components/toggle-row';
import { withBill } from '@/features/bill/with-bill';
import { itemTotal, type Bill, type Item, type Person } from '@/lib/calc';
import { confirmDelete } from '@/lib/confirm';
import { haptics } from '@/lib/haptics';
import { formatPesos, MAX_AMOUNT, parsePesos } from '@/lib/money';
import { useBillStore } from '@/store/bill-store';
import { minTouchSize, spacing } from '@/theme';

function ItemEditorScreen({ bill }: { bill: Bill }) {
  const { id } = useLocalSearchParams<{ id: string }>();
  // Read once, so deleting the item does not disturb this screen while it closes.
  const [item] = useState(() => bill.items.find((entry) => entry.id === id));
  if (!item && id !== 'new') return <Redirect href="/bill/items" />;
  return <ItemEditor bill={bill} item={item} />;
}

function ItemEditor({ bill, item }: { bill: Bill; item: Item | undefined }) {
  const router = useRouter();
  const addItem = useBillStore((state) => state.addItem);
  const updateItem = useBillStore((state) => state.updateItem);
  const removeItem = useBillStore((state) => state.removeItem);
  const nameRef = useRef<TextInputInstance>(null);

  const [name, setName] = useState(item?.name ?? '');
  const [priceText, setPriceText] = useState(item ? formatPesos(item.unitPrice).slice(1) : '');
  const [quantity, setQuantity] = useState(item?.quantity ?? 1);
  const [discountEligible, setDiscountEligible] = useState(item?.discountEligible ?? true);
  const [shares, setShares] = useState(item?.shares ?? {});
  const [showErrors, setShowErrors] = useState(false);
  const [savedMessage, setSavedMessage] = useState<string | null>(null);

  const unitPrice = parsePesos(priceText);
  const total = unitPrice === null ? null : itemTotal({ unitPrice, quantity });
  const defaultName = `Item ${bill.items.length + 1}`;
  let priceError: string | null = null;
  if (unitPrice === null) priceError = 'Enter a price, such as 150 or 150.50.';
  else if (total !== null && total > MAX_AMOUNT) priceError = 'That total is too large.';

  /** Returns false when the item cannot be saved yet. */
  const save = () => {
    if (unitPrice === null || priceError) {
      setShowErrors(true);
      return false;
    }
    const values = {
      name: name.trim() || item?.name || defaultName,
      unitPrice,
      quantity,
      discountEligible,
      shares,
    };
    haptics.add();
    if (item) updateItem(item.id, values);
    else addItem(values);
    setSavedMessage(`Saved ${values.name}.`);
    return true;
  };

  const close = () => router.dismissTo('/bill/items');

  const saveAndAddAnother = () => {
    if (!save()) return;
    setName('');
    setPriceText('');
    setQuantity(1);
    setDiscountEligible(true);
    setShares({});
    setShowErrors(false);
    nameRef.current?.focus();
  };

  const changeShares = (update: (current: Item['shares']) => Item['shares']) => {
    haptics.select();
    setShares(update);
  };

  const everyone = Object.fromEntries(bill.people.map((person) => [person.id, 1]));
  const hasDiscountedPerson = bill.people.some((person) => person.type !== 'regular');

  return (
    <Screen footer={<Button label="Save item" onPress={() => save() && close()} />}>
      <Stack.Screen options={{ title: item ? 'Edit item' : 'Add item' }} />
      {savedMessage && (
        <Notice tone="ok">
          <AppText accessibilityLiveRegion="polite">✓ {savedMessage}</AppText>
        </Notice>
      )}
      <TextField
        ref={nameRef}
        label="Item name"
        placeholder={defaultName}
        value={name}
        onChangeText={setName}
        autoCapitalize="words"
        maxLength={60}
      />
      <TextField
        label="Price for one (₱)"
        placeholder="0.00"
        value={priceText}
        onChangeText={setPriceText}
        keyboardType="decimal-pad"
        error={showErrors ? priceError : null}
      />
      <View style={styles.row}>
        <View style={styles.flex}>
          <AppText variant="strong">Quantity</AppText>
          {quantity > 1 && total !== null && (
            <AppText variant="muted">
              Total for {quantity}: {formatPesos(total)}
            </AppText>
          )}
        </View>
        <Stepper label="Quantity" value={quantity} onChange={setQuantity} />
      </View>

      <View style={styles.section}>
        <AppText variant="heading">Who shared it?</AppText>
        <ButtonRow>
          <Button label="Everyone" variant="secondary" onPress={() => changeShares(() => everyone)} />
          <Button label="Clear" variant="secondary" onPress={() => changeShares(() => ({}))} />
        </ButtonRow>
        <Sheet>
          {bill.people.map((person, index) => (
            <SharerRow
              key={person.id}
              person={person}
              index={index}
              weight={shares[person.id]}
              onChange={(weight) =>
                setShares((current) => {
                  const { [person.id]: _removed, ...others } = current;
                  return weight === undefined ? others : { ...others, [person.id]: weight };
                })
              }
            />
          ))}
        </Sheet>
        <AppText variant="muted">
          Change the numbers when portions differ. For 3 cups of rice where one person had 2, give
          them 2 and the other person 1.
        </AppText>
      </View>

      {hasDiscountedPerson && (
        <Sheet>
          <ToggleRow
            label="Senior/PWD discount applies"
            hint="Turn off if the receipt left this item out."
            value={discountEligible}
            onChange={setDiscountEligible}
          />
        </Sheet>
      )}

      <View style={styles.section}>
        {!item && (
          <Button
            label="Save and add another"
            variant="accent"
            plus
            onPress={saveAndAddAnother}
          />
        )}
        <Button label="Cancel" variant="secondary" onPress={close} />
        {item && (
          <Button
            label="Delete item"
            variant="danger"
            onPress={() =>
              confirmDelete({
                title: `Delete ${item.name}?`,
                message: 'It will be removed from the bill.',
                confirmLabel: 'Delete',
                onConfirm: () => {
                  removeItem(item.id);
                  close();
                },
              })
            }
          />
        )}
      </View>
    </Screen>
  );
}

interface SharerRowProps {
  person: Person;
  index: number;
  /** Undefined when the person did not share the item. */
  weight: number | undefined;
  onChange: (weight: number | undefined) => void;
}

function SharerRow({ person, index, weight, onChange }: SharerRowProps) {
  const isSelected = weight !== undefined;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={person.name}
        accessibilityState={{ checked: isSelected }}
        aria-checked={isSelected}
        onPress={() => {
          haptics.select();
          onChange(isSelected ? undefined : 1);
        }}
        style={styles.sharer}>
        <Avatar name={person.name} index={index} size={38} isChosen={isSelected} />
        <AppText variant={isSelected ? 'strong' : 'body'} style={styles.sharerName}>
          {person.name}
        </AppText>
      </Pressable>
      {isSelected && (
        <Stepper label={`shares for ${person.name}`} value={weight} onChange={onChange} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  flex: { flex: 1 },
  section: { gap: spacing.sm },
  sharer: {
    flex: 1,
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  sharerName: { flexShrink: 1 },
});

export default withBill(ItemEditorScreen);
