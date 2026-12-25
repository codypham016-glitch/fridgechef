import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { IconButton } from '@/components/common/icon-button';
import { ClockProvider, useNewClock } from '@/components/tour/clock';
import { SCREEN, ShowsChef } from '@/components/tour/parts';
import { pictures } from '@/components/tour/pictures';
import { spacing } from '@/constants/theme';
import { chapters, type ChapterId } from '@/features/tour/chapters';

/**
 * One of the tour's pictures on the front page. It plays once, when it is scrolled into view, and
 * rests on its last moment. With reduced motion it starts there.
 */
export function MovingPicture(props: { chapter: ChapterId; label: string; scale: number }) {
  const { chapter, label, scale } = props;
  const { ms } = chapters.find(({ id }) => id === chapter)!;
  const Picture = pictures[chapter];
  const still = useReducedMotion();
  const clock = useNewClock();
  const frame = useRef<ComponentRef<typeof View>>(null);
  const [playing, setPlaying] = useState(false);
  const [over, setOver] = useState(still);

  useEffect(() => {
    if (still) clock.value.setValue(ms);
    const element = frame.current as unknown as Element | null;
    if (still || !element || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        setPlaying(true);
        observer.disconnect();
      },
      { threshold: 0.5 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [clock, ms, still]);

  useEffect(() => {
    if (!playing) return;
    const run = Animated.timing(clock.value, {
      toValue: ms,
      duration: ms - clock.now(),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    run.start(({ finished }) => {
      if (!finished) return;
      setPlaying(false);
      setOver(true);
    });
    return () => run.stop();
  }, [playing, clock, ms]);

  function toggle() {
    if (over) {
      clock.value.setValue(0);
      setOver(false);
    }
    setPlaying(!playing);
  }

  const size = { width: SCREEN.width * scale, height: SCREEN.height * scale };
  return (
    <View>
      <View ref={frame} aria-hidden style={size}>
        <View
          style={[
            styles.picture,
            SCREEN,
            { left: (size.width - SCREEN.width) / 2, top: (size.height - SCREEN.height) / 2 },
            { transform: [{ scale }] },
          ]}
        >
          <ClockProvider clock={clock}>
            <ShowsChef value={false}>
              <Picture />
            </ShowsChef>
          </ClockProvider>
        </View>
      </View>
      <View style={styles.control}>
        <IconButton
          onHeader
          icon={playing ? Pause : over ? RotateCcw : Play}
          label={`${playing ? 'Pause' : over ? 'Play again' : 'Play'}: ${label}`}
          onPress={toggle}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  picture: { position: 'absolute' },
  control: { position: 'absolute', right: -spacing.sm, bottom: -spacing.sm },
});
