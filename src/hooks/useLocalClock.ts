import { useEffect, useState } from 'react';
import { formatLocalClock, type LocalClockSnapshot } from '../utils/portfolioLogic';

export function useLocalClock(): LocalClockSnapshot {
  const [snapshot, setSnapshot] = useState<LocalClockSnapshot>(() =>
    formatLocalClock(new Date())
  );

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setSnapshot(formatLocalClock(new Date()));
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  return snapshot;
}
