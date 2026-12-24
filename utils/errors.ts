/** Text for a failed save or load. Raw server messages stay out of the interface. */
export function requestErrorMessage(action: string) {
  return () => `We couldn't ${action}. Check your connection and try again.`;
}
