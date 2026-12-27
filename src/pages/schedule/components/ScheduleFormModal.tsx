import { useState } from "react";
import Modal from "../../../components/Modal";
import ModalField from "./ModalField";
import ModalButton from "./ModalButton";
import PriorityPicker from "./PriorityPicker";
import RepeatPicker from "./RepeatPicker";
import { getRepeatEndError } from "../data/repeatSchedules";
import { NewSchedule, Priority, Schedule } from "../../../types/schedule";

type ScheduleFormModalProps = {
  open: boolean;
  onClose: () => void;
  schedule: Schedule;
  onSave: (edited: NewSchedule) => void;
  onDelete: () => void;
};

function ScheduleFormModal({ open, onClose, schedule, onSave, onDelete }: ScheduleFormModalProps) {
  const [title, setTitle] = useState(schedule.title);
  const [date, setDate] = useState(schedule.date);
  const [time, setTime] = useState(schedule.time ?? "");
  const [priority, setPriority] = useState<Priority>(schedule.priority);
  const [repeat, setRepeat] = useState(schedule.repeat ?? "없음");
  const [repeatEnd, setRepeatEnd] = useState(schedule.repeatEnd ?? "");

  const isRepeat = repeat !== "없음";
  const repeatEndError = isRepeat ? getRepeatEndError(date, repeatEnd) : undefined;
  const canSave = title.trim() !== "" && date !== "" && !repeatEndError;

  const handleSave = () => {
    onSave({
      title: title.trim(),
      date,
      time: time || undefined,
      priority,
      repeat: isRepeat ? repeat : undefined,
      repeatEnd: isRepeat && repeatEnd ? repeatEnd : undefined,
    });
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} ariaLabel="일정 수정" className="max-w-[960px] px-8 pb-[25px] pt-7">
      <h2 className="text-body font-bold text-neutral-10">일정 수정</h2>

      <div className="mt-[30px] flex flex-col gap-5">
        <ModalField label="제목" value={title} onChange={setTitle} placeholder="일정 제목" />

        <div className="grid grid-cols-2 gap-5">
          <ModalField type="date" label="날짜" value={date} onChange={setDate} />
          <ModalField type="time" label="시간 (비우면 종일)" value={time} onChange={setTime} />
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-caption font-medium text-neutral-10">우선순위</span>
          <PriorityPicker value={priority} onChange={setPriority} />
        </div>

        <div className="grid grid-cols-2 gap-5">
          <label className="flex flex-col gap-2.5">
            <span className="text-caption font-medium text-neutral-10">반복</span>
            <RepeatPicker size="sm" value={repeat} onChange={setRepeat} />
          </label>
          {isRepeat && (
            <ModalField
              type="date"
              label="반복 종료일 (비우면 1년)"
              value={repeatEnd}
              onChange={setRepeatEnd}
              error={repeatEndError}
            />
          )}
        </div>
      </div>

      <div className="mt-[25px] flex gap-2.5">
        <ModalButton variant="danger" className="mr-auto" onClick={onDelete}>
          삭제
        </ModalButton>
        <ModalButton variant="cancel" onClick={onClose}>
          취소
        </ModalButton>
        <ModalButton variant="primary" disabled={!canSave} onClick={handleSave}>
          저장
        </ModalButton>
      </div>
    </Modal>
  );
}

export default ScheduleFormModal;