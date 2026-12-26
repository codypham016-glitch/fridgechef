import { brand } from '@/constants/brand';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { Screen } from '@/components/common/screen';
import { spacing } from '@/constants/theme';
import { useClose } from '@/hooks/use-close';

/** What really happens with people's data. Change it together with the code it describes. */
const parts: { title: string; lines: string[] }[] = [
  {
    title: 'What we keep',
    lines: [
      'Your name, email, preferences, allergies, food goals, what you tell us about your kitchen, and the food, recipes, meals, lists and store prices you save.',
      'If you keep track of what you eat: each thing with its calories, protein, carbs and fat, foods you described yourself, and daily numbers if you set them. Water, exercise, weight and waist, if you write those down. Which cooking lessons you finished.',
      `If you sign in with Google, it tells us your name, email and the address of your profile picture. It learns that you use ${brand.name}, but not what you save here.`,
      'If you play the games, your best score of each week, the gifts you got and a made-up chef name.',
      'When something in the app breaks, a technical description of it, for about 90 days.',
      'Only your account can open them, photos included. If you join the leaderboard of a game, other players see your chef name, best score of the week and outfit. The place where a photo was taken is removed before it is saved.',
    ],
  },
  {
    title: 'When you use AI',
    lines: [
      'Only if you allow it in Profile. Finding recipes, planning meals, asking questions and reading meals, labels, photos or lists go to Claude, an AI service from Anthropic. It gets what it needs to answer: your words or photo, or your food, recipes, allergies, tastes, food goals and what you wrote about your kitchen. It never gets your name or email, or your diary of what you ate.',
      "We count how often you use it. We don't keep your questions or the photos you had it read. Anthropic may keep requests for a while under its own terms.",
    ],
  },
  {
    title: 'When you scan a barcode',
    lines: [
      'The number goes to Open Food Facts, a public product database. Nothing about you does.',
    ],
  },
  {
    title: 'When you add a recipe from a link',
    lines: [
      "Our server opens the page you paste and reads the recipe. The website sees our server, not you. We don't keep the page, only the recipe you save and its link.",
    ],
  },
  {
    title: 'When you look for stores',
    lines: [
      'The ZIP code you type goes to the public store list of the US Department of Agriculture. It stays on this device, not in your account, and the app never asks where you are.',
      'On the deals page, the ZIP code and up to 12 foods also go to Kroger, to find what is on sale. Kroger does not learn who asks.',
    ],
  },
  {
    title: 'When you shop on Instacart',
    lines: [
      'Only when you press the button, the foods and amounts still on your list go to Instacart, which makes a page from them. We do not tell it who you are.',
    ],
  },
  {
    title: 'On this device',
    lines: [
      'We keep you signed in, keep a copy of your food, recipes, lists and what you ate for when you are offline, and remember the recipe you are cooking. Signing out removes them. If you speak a list in a browser, the browser turns your voice into text, and its maker may do that on its own servers.',
    ],
  },
  {
    title: 'Deleting it',
    lines: ['Deleting your account deletes everything above that we keep, for good.'],
  },
];

export default function YourDataScreen() {
  const close = useClose('/profile');
  return (
    <Screen title="Your data" onBack={close}>
      {parts.map(({ title, lines }, index) => (
        <Section key={title} title={title} space={index === 0 ? 'none' : 'lg'}>
          <View style={styles.lines}>
            {lines.map((line) => (
              <AppText key={line}>{line}</AppText>
            ))}
          </View>
        </Section>
      ))}
      <Button
        variant="text"
        label="Read the privacy policy"
        href="/privacy"
        style={styles.delete}
      />
      <Button
        variant="text"
        label="Delete account"
        href="/settings/delete-account"
        style={styles.delete}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  lines: { gap: spacing.md },
  delete: { alignSelf: 'flex-start', marginTop: spacing.lg },
});
