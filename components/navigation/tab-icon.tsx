import Svg, { Path } from 'react-native-svg';

import { colors } from '@/constants/theme';

/** `body` is filled in when active. `lines` run outside it, `details` are cut out of it. */
const icons = {
  kitchen: {
    body: 'M7 2.5h10a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z',
    details: 'M5 9.5h14M8.5 5.2v1.8M8.5 12.5v3.5',
  },
  cook: {
    body: 'M4.5 10.5h15V17a3.5 3.5 0 0 1-3.5 3.5H8A3.5 3.5 0 0 1 4.5 17ZM5 10.5c.6-3 3.4-4.5 7-4.5s6.4 1.5 7 4.500Z',
    lines: 'M12 6V3.500M10.5 3.500h3M2 13.500h2.500M19.5 13.500H22',
    details: 'M4.5 10.500h15',
  },
  shopping: {
    body: 'M3 9.500h18l-1.9 9.400a2 2 0 0 1-2 1.600H6.900a2 2 0 0 1-2-1.600Z',
    lines: 'M7.5 9.5 11 3.500M16.5 9.5 13 3.5',
    details: 'M9.3 13.200v3.600M14.7 13.200v3.6',
  },
  you: {
    body: 'M12 3.200a4.3 4.3 0 1 1 0 8.6 4.3 4.3 0 0 1 0-8.600ZM3.8 20.800c.5-4 3.7-6 8.2-6s7.7 2 8.2 6Z',
  },
} as const satisfies Record<string, { body: string; lines?: string; details?: string }>;

export type TabIconName = keyof typeof icons;

/** Outlined, or filled when active, so the current tab never depends on color alone. */
export function TabIcon({ name, active }: { name: TabIconName; active: boolean }) {
  const icon: { body: string; lines?: string; details?: string } = icons[name];
  const color = active ? colors.forest : colors.inkSoft;
  const stroke = { strokeWidth: 1.7, strokeLinecap: 'round', strokeLinejoin: 'round' } as const;
  return (
    <Svg width={26} height={26} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path d={icon.body} stroke={color} fill={active ? color : 'none'} {...stroke} />
      {icon.lines && <Path d={icon.lines} stroke={color} {...stroke} />}
      {icon.details && <Path d={icon.details} stroke={active ? colors.paper : color} {...stroke} />}
    </Svg>
  );
}
