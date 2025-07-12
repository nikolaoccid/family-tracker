import {
  addDays,
  startOfDay,
  endOfDay,
  min,
  max,
  differenceInMinutes,
  isBefore,
} from 'date-fns';

function splitDurationByDay(
  entry: Date,
  exit: Date,
): { date: string; minutes: number }[] {
  const results: { date: string; minutes: number }[] = [];

  let currentDay = startOfDay(entry);
  const finalDay = startOfDay(exit);

  while (currentDay <= finalDay) {
    const dayStart = max([entry, currentDay]);
    const dayEnd = min([exit, endOfDay(currentDay)]);
    const minutes = differenceInMinutes(dayEnd, dayStart);

    if (minutes > 0) {
      results.push({
        date: currentDay.toISOString().split('T')[0],
        minutes,
      });
    }

    currentDay = addDays(currentDay, 1);
  }

  return results;
}
