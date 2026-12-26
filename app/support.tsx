import { brand } from '@/constants/brand';
import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { Contact } from '@/components/site/contact';
import { SitePage } from '@/components/site/site-page';

const answers = [
  [
    "The confirmation email didn't come",
    'Look in your spam folder. On the sign-in page, enter your email and password: if the address still needs confirming, you can ask for a new link there.',
  ],
  [
    "Reminders don't come",
    "They only come from the phone app. Turn them on in Profile, under Reminders, and allow notifications in your phone's settings.",
  ],
  [
    'A recipe has something I avoid',
    `Check your allergies and diet in Profile, then report the recipe at the bottom of its page. Always read labels: ${brand.name} goes by the names of ingredients.`,
  ],
  [
    'It says I am offline',
    'You can read what was there last time, keep cooking, and cross off your shopping list. Everything else saves once you have a connection.',
  ],
] as const;

export default function SupportScreen() {
  return (
    <SitePage title="Support">
      <Section title="Write to us" space="lg">
        <Contact label="Email support" subject={`${brand.name} support`} />
      </Section>
      {answers.map(([question, answer]) => (
        <Section key={question} title={question} space="lg">
          <AppText>{answer}</AppText>
        </Section>
      ))}
      <Section title="I forgot my password" space="lg">
        <Button variant="text" label="Reset your password" href="/forgot-password" />
      </Section>
    </SitePage>
  );
}
