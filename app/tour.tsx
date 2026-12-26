import { brand } from '@/constants/brand';
import { useRouter } from 'expo-router';

import { TourPlayer } from '@/components/tour/tour-player';
import { useAccountStatus } from '@/features/auth/use-account';
import { useClose } from '@/hooks/use-close';
import { useHome } from '@/hooks/use-home';

/** The animated tour. Open to everyone, signed in or not. */
export default function TourScreen() {
  const signedOut = useAccountStatus() === 'signedOut';
  const router = useRouter();
  const close = useClose(useHome());
  return (
    <TourPlayer
      onClose={close}
      finish={
        signedOut
          ? { label: 'Create a free account', onPress: () => router.replace('/signup') }
          : { label: `Go to ${brand.name}`, onPress: close }
      }
    />
  );
}
