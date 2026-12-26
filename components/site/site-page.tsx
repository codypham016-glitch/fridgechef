import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { Section } from '@/components/common/list';
import { HomeLogo } from '@/components/common/home-logo';
import { Screen } from '@/components/common/screen';
import { isWeb, spacing } from '@/constants/theme';
import type { LegalSection } from '@/features/legal/pages';
import { useClose } from '@/hooks/use-close';
import { useHome } from '@/hooks/use-home';

/** A page anyone can open, signed in or not: privacy, terms, support and account deletion. */
export function SitePage(props: { title: string; intro?: string; children: ReactNode }) {
  const close = useClose(useHome());
  return (
    <Screen
      top={
        <>
          <View style={styles.top}>
            <Button variant="text" label="Back" onPress={close} />
            <HomeLogo height={48} />
          </View>
          <AppText variant="title" headingLevel={1}>
            {props.title}
          </AppText>
          {props.intro && <AppText color="headerSoft">{props.intro}</AppText>}
        </>
      }
    >
      {props.children}
      <SiteLinks />
    </Screen>
  );
}

export function LegalText({ sections }: { sections: readonly LegalSection[] }) {
  return sections.map(({ title, lines }) => (
    <Section key={title} title={title} space="lg">
      <View style={styles.lines}>
        {lines.map((line) => (
          <AppText key={line}>{line}</AppText>
        ))}
      </View>
    </Section>
  ));
}

/** The public pages, linked from each other, the sign-in screens and Profile. */
export function SiteLinks() {
  return (
    <View role={isWeb ? 'contentinfo' : undefined} style={styles.links}>
      <Button variant="text" label="Tour" href="/tour" />
      <Button variant="text" label="Privacy" href="/privacy" />
      <Button variant="text" label="Terms" href="/terms" />
      <Button variant="text" label="Photo credits" href="/photos" />
      <Button variant="text" label="Support" href="/support" />
      <Button variant="text" label="Delete an account" href="/delete-account" />
    </View>
  );
}

const styles = StyleSheet.create({
  top: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.md,
  },
  lines: { gap: spacing.md },
  links: {
    marginTop: spacing.xxl,
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: spacing.lg,
  },
});
