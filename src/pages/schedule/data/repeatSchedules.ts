import { addDays, toDateString } from "../../../utils/date";
import { NewSchedule, Schedule } from "../../../types/schedule";

const REPEAT_COUNTS: Record<string, number> = {
  매일: 365,
  매주: 52,
  매월: 12,
};

function getRepeatDate(startDate: string, repeat: string | undefined, index: number) {
  const [year, month, day] = startDate.split("-").map(Number);

  if (repeat === "매월") {
    const lastDay = new Date(year, month + index, 0).getDate();
    return toDateString(new Date(year, month - 1 + index, Math.min(day, lastDay)));
  }

  const interval = repeat === "매주" ? 7 : 1;
  return toDateString(addDays(new Date(year, month - 1, day), index * interval));
}

export function createSchedules(newSchedule: NewSchedule, firstId: number): Schedule[] {
  const { date, repeat } = newSchedule;
  const count = repeat ? REPEAT_COUNTS[repeat] ?? 1 : 1;

  return Array.from({ length: count }, (_, index) => ({
    ...newSchedule,
    id: firstId + index,
    date: getRepeatDate(date, repeat, index),
    done: false,
    repeatGroupId: repeat ? firstId : undefined,
  }));
}