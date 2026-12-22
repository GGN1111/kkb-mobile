import { File, Paths } from 'expo-file-system';

const fileFor = (fileName: string) => new File(Paths.document, fileName);

/** Copies a picked image into app storage, because the picker's own file is temporary. */
export async function saveQrImage(pickedUri: string): Promise<string> {
  const picked = new File(pickedUri);
  // A new name each time, so a replaced image is never shown from cache.
  const fileName = `payment-qr-${Date.now()}${picked.extension || '.png'}`;
  await picked.copy(fileFor(fileName));
  return fileName;
}

/** Returns null when there is no saved image or its file is missing. */
export function getQrImageUri(fileName: string | undefined): string | null {
  if (!fileName) return null;
  const file = fileFor(fileName);
  return file.exists ? file.uri : null;
}

export function deleteQrImage(fileName: string): void {
  const file = fileFor(fileName);
  if (file.exists) file.delete();
}
