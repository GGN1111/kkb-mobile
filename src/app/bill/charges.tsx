import { useRouter } from 'expo-router';
import { useState } from 'react';

import { Button } from '@/components/button';
import { OptionGroup } from '@/components/option-group';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { withBill } from '@/features/bill/with-bill';
import type { Bill } from '@/lib/calc';
import { formatPesos, parsePesos } from '@/lib/money';
import { formatPercent, parsePercent } from '@/lib/percent';
import { useBillStore } from '@/store/bill-store';

const VAT_OPTIONS = [
  { value: 'included', label: 'Already in the prices', description: 'Most restaurants' },
  { value: 'added', label: 'Added on top', description: '12% is added after the subtotal' },
  { value: 'nonVat', label: 'No VAT', description: 'The receipt says non-VAT' },
] as const;

const BASE_OPTIONS = [
  { value: 'beforeVat', label: 'Price before VAT' },
  { value: 'menuPrice', label: 'Full menu price' },
] as const;

const DISCOUNTED_OPTIONS = [
  { value: 'afterDiscount', label: 'On their discounted price' },
  { value: 'beforeDiscount', label: 'On their price before the discount' },
  { value: 'exempt', label: 'No service charge' },
] as const;

function ChargesScreen({ bill }: { bill: Bill }) {
  const router = useRouter();
  const { settings } = bill;
  const setRestaurant = useBillStore((state) => state.setRestaurant);
  const updateSettings = useBillStore((state) => state.updateSettings);
  const setReceiptTotal = useBillStore((state) => state.setReceiptTotal);

  const [rateText, setRateText] = useState(formatPercent(settings.serviceChargeRate));
  const [receiptText, setReceiptText] = useState(
    bill.receiptTotal === undefined ? '' : formatPesos(bill.receiptTotal).slice(1),
  );
  const isRateInvalid = parsePercent(rateText) === null;
  const isReceiptInvalid = receiptText.trim() !== '' && parsePesos(receiptText) === null;
  const hasServiceCharge = settings.serviceChargeRate > 0;
  const hasDiscountedPerson = bill.people.some((person) => person.type !== 'regular');

  return (
    <Screen
      description="Match these to the receipt."
      footer={
        <Button
          label="Next: Summary"
          disabled={isRateInvalid || isReceiptInvalid}
          onPress={() => router.push('/bill/summary')}
        />
      }>
      <TextField
        label="Restaurant (optional)"
        value={bill.restaurant}
        onChangeText={setRestaurant}
        autoCapitalize="words"
        maxLength={60}
      />
      <OptionGroup
        label="VAT"
        options={VAT_OPTIONS}
        value={settings.vatMode}
        onChange={(vatMode) => updateSettings({ vatMode })}
      />
      <TextField
        label="Service charge (%)"
        hint="Enter 0 if there is none."
        value={rateText}
        onChangeText={(text) => {
          setRateText(text);
          const serviceChargeRate = parsePercent(text);
          if (serviceChargeRate !== null) updateSettings({ serviceChargeRate });
        }}
        keyboardType="decimal-pad"
        error={isRateInvalid ? 'Enter a percent from 0 to 100.' : null}
      />
      {hasServiceCharge && settings.vatMode === 'included' && (
        <OptionGroup
          label="Service charge is based on"
          options={BASE_OPTIONS}
          value={settings.serviceChargeBase}
          onChange={(serviceChargeBase) => updateSettings({ serviceChargeBase })}
        />
      )}
      {hasServiceCharge && hasDiscountedPerson && (
        <OptionGroup
          label="Service charge for Senior/PWD"
          options={DISCOUNTED_OPTIONS}
          value={settings.discountedServiceCharge}
          onChange={(discountedServiceCharge) => updateSettings({ discountedServiceCharge })}
        />
      )}
      <TextField
        label="Total on the receipt (₱, optional)"
        hint="Used to check that your entries match."
        placeholder="0.00"
        value={receiptText}
        onChangeText={(text) => {
          setReceiptText(text);
          setReceiptTotal(parsePesos(text) ?? undefined);
        }}
        keyboardType="decimal-pad"
        error={isReceiptInvalid ? 'Enter an amount, such as 1,250.50.' : null}
      />
    </Screen>
  );
}

export default withBill(ChargesScreen);
