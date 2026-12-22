import { useRef, useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ButtonRow } from '@/components/button-row';
import { LinkButton } from '@/components/link-button';
import { Screen } from '@/components/screen';
import { Sheet } from '@/components/sheet';
import { ToggleRow } from '@/components/toggle-row';
import { getQrImageUri } from '@/features/payment/qr-storage';
import { computeBill, type Bill } from '@/lib/calc';
import { usePaymentStore } from '@/store/payment-store';
import { radius, useTheme } from '@/theme';

import { ReceiptCard } from './receipt-card';
import { shareCard } from './share-card';

/** Above this, the card starts without details so it stays readable in a chat. */
const MAX_PEOPLE_WITH_DETAILS = 8;

interface Props {
  /** Must have no problems, so its totals are final. */
  bill: Bill;
  /** Shown next to the share button. */
  action?: ReactNode;
  /** Extra buttons below the card. */
  children?: ReactNode;
}

/** The receipt card with its options and share button. */
export function ShareScreen({ bill, action, children }: Props) {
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
    <Screen
      footer={
        <>
          {error && (
            <AppText variant="danger" accessibilityLiveRegion="polite">
              {error}
            </AppText>
          )}
          <ButtonRow>
            <Button
              label={isSharing ? 'Preparing…' : 'Share card'}
              variant="accent"
              disabled={isSharing || !isCardReady}
              onPress={share}
            />
            {action}
          </ButtonRow>
        </>
      }>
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
      <Sheet>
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
      </Sheet>
      <LinkButton
        href="/payment"
        label={savedQrUri ? 'Change payment details' : 'Add payment QR'}
        variant="secondary"
      />
      {children}
    </Screen>
  );
}

const styles = StyleSheet.create({
  frame: { borderWidth: 1, borderRadius: radius.md, overflow: 'hidden' },
});
