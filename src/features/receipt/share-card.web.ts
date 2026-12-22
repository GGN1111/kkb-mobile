/** The web build is only a development preview and cannot capture the card. */
export async function shareCard(_card: unknown): Promise<void> {
  throw new Error('Sharing is not available on web');
}
