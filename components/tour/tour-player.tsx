import ChevronLeft from 'lucide-react-native/icons/chevron-left';
import ChevronRight from 'lucide-react-native/icons/chevron-right';
import Pause from 'lucide-react-native/icons/pause';
import Play from 'lucide-react-native/icons/play';
import RotateCcw from 'lucide-react-native/icons/rotate-ccw';
import { useCallback, useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  AppState,
  Easing,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/common/app-text';
import { Button } from '@/components/common/button';
import { IconButton } from '@/components/common/icon-button';
import { Touchable } from '@/components/common/touchable';
import { colors, foodColors, isWeb, MIN_TOUCH_TARGET, radius, spacing } from '@/constants/theme';
import { chapters, isComingSoon } from '@/features/tour/chapters';
import { useBreakpoint } from '@/hooks/use-breakpoint';

import { ClockProvider, Enter, useNewClock, useTrack } from './clock';
import { ComingSoon, STAGE } from './parts';
import { pictures } from './pictures';

const LAST = chapters.length - 1;
/** Larger than this and the drawings look coarse beside the page. */
const MAX_SCALE = 1.5;

/** The animated tour of the app. Drawn live from the app's own parts, so it always looks like the app. */
export function TourPlayer(props: {
  onClose: () => void;
  /** What to do once it is over. */
  finish: { label: string; onPress: () => void };
}) {
  const { onClose, finish } = props;
  const insets = useSafeAreaInsets();
  const wide = useBreakpoint() !== 'mobile';
  const clock = useNewClock();
  const [index, setIndex] = useState(0);
  // Waits to hear whether the device asks for less motion.
  const [playing, setPlaying] = useState(false);
  const [still, setStill] = useState(false);
  // Counts openings, so opening the same chapter again starts it again.
  const [opened, setOpened] = useState(0);
  const [over, setOver] = useState(false);
  const chapter = chapters[index]!;

  useEffect(() => {
    let left = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (left) return;
        setStill(reduce);
        if (reduce) clock.value.setValue(chapters[0]!.ms);
        else setPlaying(true);
      });
    return () => {
      left = true;
    };
  }, [clock]);

  /** With less motion, a chapter opens on its last picture. Pressing play still plays it. */
  const open = useCallback(
    (to: number, play: boolean) => {
      clock.value.stopAnimation();
      clock.value.setValue(still && !play ? chapters[to]!.ms : 0);
      setIndex(to);
      setOpened((count) => count + 1);
      setOver(false);
      setPlaying(play);
    },
    [clock, still],
  );

  useEffect(() => {
    if (!playing) return;
    const run = Animated.timing(clock.value, {
      toValue: chapter.ms,
      duration: chapter.ms - clock.now(),
      easing: Easing.linear,
      useNativeDriver: false,
    });
    run.start(({ finished }) => {
      if (!finished) return;
      if (index < LAST) {
        open(index + 1, true);
      } else {
        setPlaying(false);
        setOver(true);
      }
    });
    return () => run.stop();
  }, [playing, opened, index, chapter, clock, open]);

  const toggle = useCallback(() => {
    if (playing) setPlaying(false);
    else if (clock.now() < chapter.ms) setPlaying(true);
    else open(index === LAST ? 0 : index, true);
  }, [playing, clock, chapter, index, open]);

  const step = useCallback(
    (by: number) => {
      const to = index + by;
      if (to >= 0 && to <= LAST) open(to, playing || (over && !still));
    },
    [index, open, playing, over, still],
  );

  // Nobody should come back to the middle of something they did not see.
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state !== 'active') setPlaying(false);
    });
    return () => listener.remove();
  }, []);

  useEffect(() => {
    if (!isWeb) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === 'ArrowRight') step(1);
      else if (event.key === 'ArrowLeft') step(-1);
      else if (event.key === 'Escape') onClose();
      // On a button, the space bar presses that button.
      else if (event.key === ' ' && event.target === document.body) toggle();
      else return;
      event.preventDefault();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [step, toggle, onClose]);

  const last = index === LAST;
  const PlayIcon = playing ? Pause : over ? RotateCcw : Play;
  const playLabel = playing ? 'Pause' : over ? 'Watch again' : 'Play';
  const before = chapters[Math.max(0, index - 1)]!;

  return (
    <ClockProvider clock={clock}>
      <View style={[styles.page, { backgroundColor: foodColors[before.backdrop].tile }]}>
        <Enter
          key={chapter.id}
          at={0}
          from="fade"
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: foodColors[chapter.backdrop].tile, pointerEvents: 'none' },
          ]}
        />
        <View style={[styles.column, { paddingTop: insets.top + spacing.sm }]}>
          <View style={styles.top}>
            <View role="group" aria-label="Chapters" style={styles.chapters}>
              {chapters.map(({ id, name, ms }, at) => (
                <Touchable
                  key={id}
                  accessibilityRole="button"
                  accessibilityLabel={`${at + 1}. ${name}`}
                  aria-current={at === index ? 'step' : undefined}
                  onPress={() => open(at, playing || (over && !still))}
                  baseStyle={styles.chapter}
                  hoverStyle={styles.hover}
                >
                  <View style={styles.mark}>
                    {at < index && <View style={styles.seen} />}
                    {at === index && <Elapsed key={id} ms={ms} />}
                  </View>
                </Touchable>
              ))}
            </View>
            <Button variant="text" label={over ? 'Close' : 'Skip tour'} onPress={onClose} />
          </View>
        </View>

        <ScrollView
          role="main"
          style={styles.scroll}
          contentContainerStyle={[styles.column, styles.grow]}
        >
          <View style={[styles.body, wide && styles.wide]}>
            <View style={[styles.words, wide && styles.wideWords]}>
              {isComingSoon(chapter) && <ComingSoon />}
              <View aria-live="polite" style={styles.caption}>
                <AppText variant="title" headingLevel={1} style={wide && styles.wideTitle}>
                  {chapter.title}
                </AppText>
                <AppText style={[styles.text, wide && styles.wideText]}>{chapter.text}</AppText>
              </View>
              {last && (
                <Button label={finish.label} onPress={finish.onPress} style={styles.finish} />
              )}
            </View>
            <Stage key={chapter.id} index={index} />
          </View>
        </ScrollView>

        <View style={{ paddingBottom: insets.bottom + spacing.md }}>
          <View role="group" aria-label="Tour controls" style={styles.controls}>
            <IconButton
              icon={ChevronLeft}
              label="Previous chapter"
              disabled={index === 0}
              onPress={() => step(-1)}
            />
            <Button
              variant="secondary"
              label={playLabel}
              icon={<PlayIcon size={20} color={colors.ink} aria-hidden />}
              onPress={toggle}
              style={styles.play}
            />
            <IconButton
              icon={ChevronRight}
              label="Next chapter"
              disabled={last}
              onPress={() => step(1)}
            />
          </View>
        </View>
      </View>
    </ClockProvider>
  );
}

function Elapsed({ ms }: { ms: number }) {
  const width = useTrack([0, ms], [0, 100], Easing.linear);
  return (
    <Animated.View
      style={[
        styles.seen,
        { width: width.interpolate({ inputRange: [0, 100], outputRange: ['0%', '100%'] }) },
      ]}
    />
  );
}

/** Fits the picture into the room that is left. Hidden from screen readers: the caption says it. */
function Stage({ index }: { index: number }) {
  const [room, setRoom] = useState<{ width: number; height: number } | null>(null);
  const Picture = pictures[chapters[index]!.id];
  return (
    <View
      aria-hidden
      onLayout={({ nativeEvent: { layout } }) => setRoom(layout)}
      style={styles.stage}
    >
      {room && (
        <View
          style={{
            position: 'absolute',
            left: (room.width - STAGE.width) / 2,
            top: (room.height - STAGE.height) / 2,
            width: STAGE.width,
            height: STAGE.height,
            transform: [
              {
                scale: Math.min(room.width / STAGE.width, room.height / STAGE.height, MAX_SCALE),
              },
            ],
          }}
        >
          <Picture />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1 },
  scroll: { flex: 1 },
  grow: { flexGrow: 1 },
  column: {
    width: '100%',
    maxWidth: 1040,
    marginHorizontal: 'auto',
    paddingHorizontal: spacing.lg,
  },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.lg },
  chapters: { flex: 1, flexDirection: 'row' },
  chapter: { flex: 1, height: MIN_TOUCH_TARGET, paddingHorizontal: 2, justifyContent: 'center' },
  hover: { opacity: 0.85 },
  mark: {
    height: 6,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.ink,
    overflow: 'hidden',
  },
  seen: { width: '100%', height: '100%', backgroundColor: colors.ink },
  body: { flexGrow: 1, marginTop: spacing.sm, gap: spacing.lg },
  wide: { flexDirection: 'row', alignItems: 'stretch', gap: spacing.xxl },
  words: { gap: spacing.md },
  wideWords: { flex: 1, justifyContent: 'center' },
  caption: { gap: spacing.xs },
  wideTitle: { fontSize: 44, lineHeight: 50, letterSpacing: -1.2 },
  text: { maxWidth: 440 },
  wideText: { fontSize: 19, lineHeight: 29 },
  finish: { alignSelf: 'flex-start' },
  stage: { flexGrow: 1, flexBasis: 0, minHeight: 230 },
  controls: {
    marginTop: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  play: { minWidth: 148 },
});
