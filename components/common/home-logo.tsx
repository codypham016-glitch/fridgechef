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
  onForest?: boolean;
}) {
  const home = useHome();
  return (
    <Touchable
      squish
      href={home}
      accessibilityLabel={`${brand.name}, go to the homepage`}
      baseStyle={styles.link}
      hoverStyle={styles.active}
      pressedStyle={styles.active}
    >
      {props.mark ? (
        <LogoMark height={props.height} />
      ) : (
        <Logo height={props.height} onForest={props.onForest} />
      )}
    </Touchable>
  );
}

const styles = StyleSheet.create({ link: { alignSelf: 'flex-start' }, active: { opacity: 0.85 } });
