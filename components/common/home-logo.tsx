import { brand } from '@/constants/brand';
import { StyleSheet } from 'react-native';

import { useHome } from '@/hooks/use-home';

import { Logo, LogoMark } from './logo';
import { Touchable } from './touchable';

/** The logo as the way home, as people expect on a website. */
export function HomeLogo(props: {
  height: number;
  /** The picture alone, where the name is too small to read. */
  mark?: boolean;
}) {
  const home = useHome();
  const Picture = props.mark ? LogoMark : Logo;
  return (
    <Touchable
      squish
      href={home}
      accessibilityLabel={`${brand.name}, go to the homepage`}
      baseStyle={styles.link}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      <Picture height={props.height} />
    </Touchable>
  );
}

const styles = StyleSheet.create({ link: { alignSelf: 'flex-start' }, active: { opacity: 0.85 } });
