import { brand } from '@/constants/brand';
import type { Href } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/common/app-text';
import { Logo } from '@/components/common/logo';
import { Touchable } from '@/components/common/touchable';
import { colors, isWeb, layout, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';

const columns: readonly { title: string; links: readonly (readonly [string, Href])[] }[] = [
  {
    title: brand.name,
    links: [
      ['Tour', '/tour'],
      ['Produce Kart', '/kart'],
      ['Create account', '/signup'],
      ['Sign in', '/login'],
    ],
  },
  {
    title: 'Help',
    links: [
      ['Support', '/support'],
      ['Delete an account', '/delete-account'],
    ],
  },
  {
    title: 'About',
    links: [
      ['Privacy', '/privacy'],
      ['Terms', '/terms'],
      ['Photo credits', '/photos'],
    ],
  },
];

/** The foot of the front page. Other public pages use the shorter SiteLinks. */
export function SiteFooter() {
  return (
    <View role={isWeb ? 'contentinfo' : undefined} style={styles.band}>
      <View style={styles.row}>
        <View style={styles.logo}>
          <Logo height={56} />
        </View>
        {columns.map(({ title, links }) => (
          <View key={title} style={styles.column}>
            <AppText variant="label" color="forestSoft">
              {title}
            </AppText>
            {links.map(([label, href]) => (
              <Touchable
                key={label}
                href={href}
                baseStyle={styles.link}
                hoverStyle={styles.active}
                pressedStyle={styles.active}
              >
                <AppText variant="strong" color="white">
                  {label}
                </AppText>
              </Touchable>
            ))}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  band: { paddingVertical: spacing.xxl, backgroundColor: colors.forest },
  row: {
    width: '100%',
    maxWidth: layout.page,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: spacing.xl,
  },
  logo: {
    alignSelf: 'flex-start',
    padding: spacing.md,
    borderRadius: radius.card,
    backgroundColor: colors.white,
  },
  column: { minWidth: 132 },
  link: { minHeight: MIN_TOUCH_TARGET, justifyContent: 'center' },
  active: { opacity: 0.85 },
});
