import { Redirect } from 'expo-router';
import { useRef, useState } from 'react';
import { StyleSheet, Switch, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';
import { withBill } from '@/features/bill/with-bill';
import { getQrImageUri } from '@/features/payment/qr-storage';
import { ReceiptCard } from '@/features/receipt/receipt-card';
import { shareCard } from '@/features/receipt/share-card';
import { computeBill, type Bill } from '@/lib/calc';
import { usePaymentStore } from '@/store/payment-store';
import { radius, spacing, useTheme } from '@/theme';

/** Above this, the card starts without details so it stays readable in a chat. */
const MAX_PEOPLE_WITH_DETAILS = 8;

function ReceiptScreen({ bill }: { bill: Bill }) {
  const theme = useTheme();
  const cardRef = useRef<React.ComponentRef<typeof View>>(null);
  const { displayName, qrFileName } = usePaymentStore();
  const savedQrUri = getQrImageUri(qrFileName);

  const [showDetails, setShowDetails] = useState(bill.people.length <= MAX_PEOPLE_WITH_DETAILS);
  const [includeQr, setIncludeQr] = useState(true);
  const [settledQrUri, setSettledQrUri] = useState<string | null>(null);
  const [isSharing, setIsSharing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const result = computeBill(bill);
  if (result.problems.length > 0) return <Redirect href="/bill/summary" />;

  const qrUri = includeQr ? savedQrUri : null;
  const isCardReady = qrUri === null || qrUri === settledQrUri;

  const share = async () => {
    setError(null);
    setIsSharing(true);
    try {
      await shareCard(cardRef);
    } catch (cause) {
      console.warn('Could not share the card', cause);
      setError('The card could not be shared. Please try again.');
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <Screen description="Check the card, then share it with the group.">
      <View style={[styles.frame, { borderColor: theme.border }]}>
        <ReceiptCard
          ref={cardRef}
          bill={bill}
          result={result}
          showDetails={showDetails}
          payTo={displayName.trim()}
          qrUri={qrUri}
          onQrSettled={() => setSettledQrUri(qrUri)}
        />
      </View>
      <Button
        label={isSharing ? 'Preparing…' : 'Share card'}
        disabled={isSharing || !isCardReady}
        onPress={share}
      />
      {error && (
        <AppText variant="danger" accessibilityLiveRegion="polite">
          {error}
        </AppText>
      )}
      <ToggleRow
        label="Show items and charges"
        hint="This includes any Senior/PWD discount."
        value={showDetails}
        onChange={setShowDetails}
      />
      {savedQrUri && (
        <ToggleRow
          label="Include payment QR"
          hint="Anyone who sees the card can scan it."
          value={includeQr}
          onChange={(value) => {
            setSettledQrUri(null);
            setIncludeQr(value);
          }}
        />
      )}
      <LinkButton
        href="/payment"
        label={savedQrUri ? 'Change payment details' : 'Add payment QR'}
        variant="secondary"
      />
    </Screen>
  );
}

interface ToggleRowProps {
  label: string;
  hint: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

function ToggleRow({ label, hint, value, onChange }: ToggleRowProps) {
  return (
    <View style={styles.toggle}>
      <View style={styles.toggleLabel}>
        <AppText variant="strong">{label}</AppText>
        <AppText variant="muted">{hint}</AppText>
      </View>
      <Switch accessibilityLabel={label} value={value} onValueChange={onChange} />
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
  toggle: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  toggleLabel: { flex: 1 },
});

export default withBill(ReceiptScreen);
