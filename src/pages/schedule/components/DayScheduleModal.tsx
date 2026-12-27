import Modal from "../../../components/Modal";
import Badge from "../../../components/Badge";
import ModalButton from "./ModalButton";
import { priorityBadges } from "./TodayScheduleCard";
import { Schedule } from "../../../types/schedule";

type DayScheduleModalProps = {
  open: boolean;
  onClose: () => void;
  date: string;
  schedules: Schedule[];
  onScheduleClick: (id: number) => void;
};

function DayScheduleModal({ open, onClose, date, schedules, onScheduleClick }: DayScheduleModalProps) {
  const [, month, day] = date.split("-").map(Number);
  const heading = `${month}월 ${day}일 일정`;

  return (
    <Modal open={open} onClose={onClose} ariaLabel={heading} className="max-w-[578px] px-8 pb-7 pt-7">
      <h2 className="text-body font-bold text-neutral-10">{heading}</h2>

      <ul className="scrollbar-thin -mr-3 mt-5 flex max-h-[350px] flex-col gap-2.5 overflow-y-auto pr-2">
        {schedules.map((schedule) => {
          const badge = priorityBadges[schedule.priority];

          return (
            <li key={schedule.id}>
              <button
                type="button"
                onClick={() => onScheduleClick(schedule.id)}
                className="flex h-[50px] w-full items-center gap-[15px] rounded-[10px] border border-neutral-80 bg-primary-90 px-5 text-caption font-medium transition-colors hover:border-primary-10"
              >
                <span
                  className={`min-w-0 truncate ${
                    schedule.done ? "text-neutral-70 line-through decoration-neutral-80" : "text-neutral-10"
                  }`}
                >
                  {schedule.title}
                </span>
                <span className="ml-auto shrink-0">
                  <Badge color={badge.color}>{badge.label}</Badge>
                </span>
                <span className="shrink-0 text-neutral-60">{schedule.time ?? "종일"}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-[25px] flex justify-end">
        <ModalButton variant="cancel" onClick={onClose}>
          닫기
        </ModalButton>
      </div>
    </Modal>
  );
}

export default DayScheduleModal;