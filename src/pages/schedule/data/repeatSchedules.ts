import { addDays, toDateString } from "../../../utils/date";
import { NewSchedule, Schedule } from "../../../types/schedule";

function getOneYearLater(date: string) {
  const [year, month, day] = date.split("-").map(Number);
  return toDateString(new Date(year + 1, month - 1, day));
}

function getRepeatDate(startDate: string, repeat: string, index: number) {
  const [year, month, day] = startDate.split("-").map(Number);

  if (repeat === "매월") {
    const lastDay = new Date(year, month + index, 0).getDate();
    return toDateString(new Date(year, month - 1 + index, Math.min(day, lastDay)));
  }

  const interval = repeat === "매주" ? 7 : 1;
  return toDateString(addDays(new Date(year, month - 1, day), index * interval));
}

function getRepeatDates({ date, repeat, repeatEnd }: NewSchedule) {
  if (!repeat) return [date];

  const lastDate = repeatEnd ?? getOneYearLater(date);
  const dates: string[] = [];
  for (let next = date; next <= lastDate; next = getRepeatDate(date, repeat, dates.length)) {
    dates.push(next);
  }
  return dates;
}

export function getRepeatEndError(date: string, repeatEnd: string) {
  if (date === "" || repeatEnd === "") return undefined;
  if (repeatEnd < date) return "종료일은 시작 날짜보다 빠를 수 없어요.";
  if (repeatEnd > getOneYearLater(date)) return "종료일은 시작 날짜부터 1년 안으로 골라주세요.";
  return undefined;
}

export function createSchedules(newSchedule: NewSchedule, firstId: number, groupId = firstId): Schedule[] {
  return getRepeatDates(newSchedule).map((date, index) => ({
    ...newSchedule,
    id: firstId + index,
    date,
    done: false,
    repeatGroupId: newSchedule.repeat ? groupId : undefined,
  }));
}