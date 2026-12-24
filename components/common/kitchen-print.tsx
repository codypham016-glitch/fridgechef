import { Image } from 'expo-image';

/** A kitchen shelf in one color of ink. Decorative, so screen readers skip it. */
export function KitchenPrint({ height }: { height: number | '100%' }) {
  return (
    <Image
      source={require('@/assets/images/kitchen-print.svg')}
      contentFit="cover"
      // When a wide page crops it, keep the pot standing on the table.
      contentPosition={{ top: '70%', left: '50%' }}
      aria-hidden
      style={{ width: '100%', height }}
    />
  );
}
