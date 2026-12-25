import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/** Whether the device asks for less motion. True until it has answered, so nothing starts and stops again. */
export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(true);
  useEffect(() => {
    let left = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((answer) => {
        if (!left) setReduced(answer);
      });
    const listener = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduced);
    return () => {
      left = true;
      listener.remove();
    };
  }, []);
  return reduced;
}
