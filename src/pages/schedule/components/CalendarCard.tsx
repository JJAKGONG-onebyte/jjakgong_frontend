import { useState } from "react";
import ScheduleCard from "./ScheduleCard";
import { ReactComponent as CalendarMonthIcon } from "../../../assets/icons/calendar-month.svg";
import { ReactComponent as ChevronDownIcon } from "../../../assets/icons/chevron-down.svg";
import { Schedule } from "../../../types/schedule";

type CalendarCardProps = {
  initialYear: number;
  initialMonth: number;
  today: string;
  schedules: Schedule[];
  onScheduleClick: (id: number) => void;
  onMoreClick: (date: string) => void;
};

const weekdays = ["일", "월", "화", "수", "목", "금", "토"];

const gridColumns = "grid grid-cols-[repeat(6,minmax(0,163fr))_minmax(0,143fr)]";

const CALENDAR_HEIGHT = 545;
const DAY_NUMBER_HEIGHT = 37;
const CHIP_SLOT_HEIGHT = 23;

function getWeeks(year: number, month: number) {
  const firstWeekday = new Date(year, month - 1, 1).getDay();
  const lastDate = new Date(year, month, 0).getDate();

  const cells: (number | null)[] = [
    ...Array(firstWeekday).fill(null),
    ...Array.from({ length: lastDate }, (_, i) => i + 1),
  ];
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

function toDateString(year: number, month: number, day: number) {
  return `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function getChipStyle(schedule: Schedule) {
  if (schedule.done) return "bg-neutral-90 text-neutral-80";
  if (schedule.priority === "high") return "bg-ter-80 text-white";
  if (schedule.priority === "medium") return "bg-primary-10 text-white";
  return "border border-neutral-70 bg-neutral-100 text-neutral-60";
}

function CalendarCard({
  initialYear,
  initialMonth,
  today,
  schedules,
  onScheduleClick,
  onMoreClick,
}: CalendarCardProps) {
  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);

  const moveMonth = (diff: number) => {
    const next = new Date(viewYear, viewMonth - 1 + diff, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth() + 1);
  };

  const weeks = getWeeks(viewYear, viewMonth);
  const rowHeight = CALENDAR_HEIGHT / weeks.length;
  const maxChips = Math.floor((rowHeight - DAY_NUMBER_HEIGHT + 5) / CHIP_SLOT_HEIGHT);

  return (
    <ScheduleCard
      title="일정 목록 / 캘린더"
      icon={
        <span className="flex h-[30px] w-[30px] items-center justify-center">
          <CalendarMonthIcon className="h-[25px] w-[22.5px]" />
        </span>
      }
      background="light"
      headerRight={
        <div className="-mr-[7px] flex items-center gap-2">
          <span className="text-small text-neutral-60">{viewYear}년</span>
          <button
            type="button"
            aria-label="이전 달"
            onClick={() => moveMonth(-1)}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-primary-90"
          >
            <ChevronDownIcon className="h-[9px] w-[14px] rotate-90" />
          </button>
          <p className="min-w-[63px] text-center text-base font-bold text-primary-10">{viewMonth}월</p>
          <button
            type="button"
            aria-label="다음 달"
            onClick={() => moveMonth(1)}
            className="flex h-8 w-8 items-center justify-center rounded-full hover:bg-primary-90"
          >
            <ChevronDownIcon className="h-[9px] w-[14px] -rotate-90" />
          </button>
        </div>
      }
    >
      <div className="-mx-1.5">
        <div
          className={`${gridColumns} mt-[5px] h-[26px] rounded-t-[15px] bg-gradient-to-b from-white to-gradient-3 pt-[5px]`}
        >
          {weekdays.map((weekday, index) => (
            <span
              key={weekday}
              className={`pl-1.5 text-caption font-medium ${
                index === 0 || index === 6 ? "text-neutral-60" : "text-neutral-10"
              }`}
            >
              {weekday}
            </span>
          ))}
        </div>

        <div className="mt-0.5 border-t-2 border-neutral-80">
          {weeks.map((week, weekIndex) => (
            <div
              key={weekIndex}
              className={`${gridColumns} border-b border-neutral-90 last:border-b-0`}
              style={{ height: rowHeight }}
            >
              {week.map((day, dayIndex) => {
                if (day === null) return <div key={dayIndex} />;

                const dateString = toDateString(viewYear, viewMonth, day);
                const isToday = dateString === today;
                const isWeekend = dayIndex === 0 || dayIndex === 6;
                const daySchedules = schedules.filter((schedule) => schedule.date === dateString);

                const isOverflow = daySchedules.length > maxChips;
                const visibleSchedules = isOverflow ? daySchedules.slice(0, maxChips - 1) : daySchedules;
                const hiddenCount = daySchedules.length - visibleSchedules.length;

                return (
                  <div key={dayIndex} className="min-w-0 px-1.5 pt-px">
                    {isToday ? (
                      <span className="-ml-2 inline-flex h-8 w-8 items-center justify-center rounded-full bg-primary-10 text-body font-bold text-neutral-100 shadow-50">
                        {day}
                      </span>
                    ) : (
                      <span className={`text-body ${isWeekend ? "text-neutral-60" : "text-neutral-10"}`}>
                        {day}
                      </span>
                    )}

                    <ul className="mt-0.5 flex flex-col gap-[5px]">
                      {visibleSchedules.map((schedule) => (
                        <li key={schedule.id} className="h-[18px]">
                          <button
                            type="button"
                            onClick={() => onScheduleClick(schedule.id)}
                            className={`block h-full w-full truncate rounded-full px-2 text-center text-caption font-bold leading-[18px] ${getChipStyle(schedule)}`}
                          >
                            {schedule.title}
                          </button>
                        </li>
                      ))}
                      {isOverflow && (
                        <li className="h-[18px]">
                          <button
                            type="button"
                            onClick={() => onMoreClick(dateString)}
                            className="block h-full w-full rounded-full px-2 text-left text-caption font-medium leading-[18px] text-neutral-60 hover:bg-neutral-90"
                          >
                            +{hiddenCount}개
                          </button>
                        </li>
                      )}
                    </ul>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </ScheduleCard>
  );
}

export default CalendarCard;