import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { TextField } from '@/components/text-field';
import { deleteQrImage, getQrImageUri, saveQrImage } from '@/features/payment/qr-storage';
import { confirmDelete } from '@/lib/confirm';
import { usePaymentStore } from '@/store/payment-store';
import { radius, spacing } from '@/theme';

export default function PaymentScreen() {
  const { displayName, qrFileName, updateProfile } = usePaymentStore();
  const [error, setError] = useState<string | null>(null);
  const qrUri = getQrImageUri(qrFileName);

  const chooseImage = async () => {
    setError(null);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 1,
      });
      const picked = result.assets?.[0];
      if (!picked) return;
      const newFileName = await saveQrImage(picked.uri);
      updateProfile({ qrFileName: newFileName });
      if (qrFileName) deleteQrImage(qrFileName);
    } catch (cause) {
      console.warn('Could not save the QR image', cause);
      setError('That image could not be saved. Try again or choose another one.');
    }
  };

  const removeImage = () =>
    confirmDelete({
      title: 'Remove your QR image?',
      message: 'It will no longer appear on receipt cards.',
      confirmLabel: 'Remove',
      onConfirm: () => {
        updateProfile({ qrFileName: undefined });
        if (qrFileName) deleteQrImage(qrFileName);
      },
    });

  return (
    <Screen description="Shown on the receipt card, so everyone knows who to pay. You only set this up once.">
      <TextField
        label="Your name"
        value={displayName}
        onChangeText={(text) => updateProfile({ displayName: text })}
        autoCapitalize="words"
        autoCorrect={false}
        maxLength={40}
      />
      <View style={styles.section}>
        <AppText variant="heading">Your QR code</AppText>
        {qrUri ? (
          <Image
            source={{ uri: qrUri }}
            accessibilityLabel="Your payment QR"
            resizeMode="contain"
            style={styles.qr}
          />
        ) : (
          <AppText>
            Save your GCash, Maya, or bank QR to your photos, then choose it here.
          </AppText>
        )}
        <AppText variant="muted">
          Crop close to the QR code, but keep a little white space around it so it scans.
        </AppText>
        <Button
          label={qrUri ? 'Replace QR image' : 'Choose QR image'}
          variant={qrUri ? 'secondary' : 'accent'}
          plus={!qrUri}
          onPress={chooseImage}
        />
        {qrUri && <Button label="Remove QR image" variant="danger" onPress={removeImage} />}
        {error && (
          <AppText variant="danger" accessibilityLiveRegion="polite">
            {error}
          </AppText>
        )}
      </View>
      <AppText variant="muted">
        Your name and QR stay on this phone until you share a card that includes them.
      </AppText>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  // White behind the code keeps it scannable in dark mode.
  qr: {
    width: 240,
    height: 240,
    alignSelf: 'center',
    borderRadius: radius.md,
    backgroundColor: '#FFFFFF',
  },
});
