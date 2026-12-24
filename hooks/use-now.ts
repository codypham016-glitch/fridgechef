import { useEffect, useState } from 'react';

import { greetingFor, toDateKey } from '@/utils/dates';

function readClock() {
  const now = new Date();
  return { today: toDateKey(now), greeting: greetingFor(now.getHours()) };
}

/** Today's date and greeting. Stays right when the app is left open past midnight. */
export function useNow() {
  const [clock, setClock] = useState(readClock);
  useEffect(() => {
    const timer = setInterval(() => {
      setClock((previous) => {
        const next = readClock();
        const same = previous.today === next.today && previous.greeting === next.greeting;
        return same ? previous : next;
      });
    }, 60_000);
    return () => clearInterval(timer);
  }, []);
  return clock;
}
