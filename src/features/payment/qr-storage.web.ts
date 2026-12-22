// The web build is only a development preview, so it keeps the picked image's own address.
export async function saveQrImage(pickedUri: string): Promise<string> {
  return pickedUri;
}

export function getQrImageUri(fileName: string | undefined): string | null {
  return fileName ?? null;
}

export function deleteQrImage(_fileName: string): void {}
