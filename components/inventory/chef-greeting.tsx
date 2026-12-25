import { AppText } from '@/components/common/app-text';
import { ChefSays, type ChefMood } from '@/components/common/chef';
import { StyleSheet } from 'react-native';
import { useBreakpoint } from '@/hooks/use-breakpoint';

/** The chef at the top of Home: a greeting, and the one thing worth knowing about the kitchen. */
export function ChefGreeting(props: {
  greeting: string;
  mood: ChefMood;
  /** What the chef points out. */
  line?: string | false;
  /** Small print with the counts. */
  summary?: string | false;
}) {
  const mobile = useBreakpoint() === 'mobile';
  return (
    <ChefSays mood={props.mood} size={mobile ? 128 : 150}>
      <AppText variant="title" headingLevel={1} style={mobile && styles.compact}>
        {props.greeting}
      </AppText>
      {props.line && <AppText variant="strong">{props.line}</AppText>}
      {props.summary && <AppText variant="fine">{props.summary}</AppText>}
    </ChefSays>
  );
}

const styles = StyleSheet.create({ compact: { fontSize: 27, lineHeight: 30 } });
