import { Redirect } from 'expo-router';

import { Landing } from '@/components/site/landing';
import { isWeb } from '@/constants/theme';

/** The website's front page. The phone app starts at sign-in instead. */
export default function WelcomeScreen() {
  return isWeb ? <Landing /> : <Redirect href="/login" />;
}
