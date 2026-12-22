import { Redirect, Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Switch, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { Screen } from '@/components/screen';
import { Stepper } from '@/components/stepper';
import { TextField } from '@/components/text-field';
import { withBill } from '@/features/bill/with-bill';
import { itemTotal, type Bill, type Item, type Person } from '@/lib/calc';
import { confirmDelete } from '@/lib/confirm';
import { formatPesos, MAX_AMOUNT, parsePesos } from '@/lib/money';
import { useBillStore } from '@/store/bill-store';
import { minTouchSize, spacing, useTheme } from '@/theme';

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

  const everyone = Object.fromEntries(bill.people.map((person) => [person.id, 1]));
  const hasDiscountedPerson = bill.people.some((person) => person.type !== 'regular');

  return (
    <Screen description="Copy the item from the receipt, then choose who shared it.">
      <Stack.Screen options={{ title: item ? 'Edit item' : 'Add item' }} />
      {savedMessage && (
        <AppText variant="muted" accessibilityLiveRegion="polite">
          ✓ {savedMessage}
        </AppText>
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
        <AppText variant="strong">Quantity</AppText>
        <Stepper label="Quantity" value={quantity} onChange={setQuantity} />
      </View>
      {quantity > 1 && total !== null && (
        <AppText variant="muted">Total for {quantity}: {formatPesos(total)}</AppText>
      )}

      <AppText variant="heading">Who shared it?</AppText>
      <View style={styles.shortcuts}>
        <View style={styles.shortcut}>
          <Button label="Everyone" variant="secondary" onPress={() => setShares(everyone)} />
        </View>
        <View style={styles.shortcut}>
          <Button label="Clear" variant="secondary" onPress={() => setShares({})} />
        </View>
      </View>
      <Card>
        {bill.people.map((person) => (
          <SharerRow
            key={person.id}
            person={person}
            weight={shares[person.id]}
            onChange={(weight) =>
              setShares((current) => {
                const { [person.id]: _removed, ...others } = current;
                return weight === undefined ? others : { ...others, [person.id]: weight };
              })
            }
          />
        ))}
      </Card>
      <AppText variant="muted">
        Change the numbers when portions differ. For 3 cups of rice where one person had 2, give
        them 2 and the other person 1.
      </AppText>

      {hasDiscountedPerson && (
        <View style={styles.row}>
          <View style={styles.switchLabel}>
            <AppText variant="strong">Senior/PWD discount applies</AppText>
            <AppText variant="muted">Turn off if the receipt left this item out.</AppText>
          </View>
          <Switch
            accessibilityLabel="Senior/PWD discount applies"
            value={discountEligible}
            onValueChange={setDiscountEligible}
          />
        </View>
      )}

      <Button label="Save item" onPress={() => save() && close()} />
      {!item && (
        <Button label="Save and add another" variant="secondary" onPress={saveAndAddAnother} />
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
    </Screen>
  );
}

interface SharerRowProps {
  person: Person;
  /** Undefined when the person did not share the item. */
  weight: number | undefined;
  onChange: (weight: number | undefined) => void;
}

function SharerRow({ person, weight, onChange }: SharerRowProps) {
  const theme = useTheme();
  const isSelected = weight !== undefined;
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={person.name}
        accessibilityState={{ checked: isSelected }}
        aria-checked={isSelected}
        onPress={() => onChange(isSelected ? undefined : 1)}
        style={styles.sharer}>
        <View
          style={[
            styles.checkbox,
            {
              borderColor: isSelected ? theme.primary : theme.textMuted,
              backgroundColor: isSelected ? theme.primary : 'transparent',
            },
          ]}>
          {isSelected && (
            <AppText variant="strong" style={{ color: theme.onPrimary }}>
              ✓
            </AppText>
          )}
        </View>
        <AppText style={styles.sharerName}>{person.name}</AppText>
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
  shortcuts: { flexDirection: 'row', gap: spacing.sm },
  shortcut: { flex: 1 },
  switchLabel: { flex: 1 },
  sharer: {
    flex: 1,
    minHeight: minTouchSize,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  sharerName: { flexShrink: 1 },
  checkbox: {
    width: 26,
    height: 26,
    borderWidth: 2,
    borderRadius: 6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default withBill(ItemEditorScreen);
