import { useState } from "react";
import ScheduleCard from "./ScheduleCard";
import FormField from "../../../components/FormField";
import Input from "../../../components/Input";
import Button from "../../../components/Button";
import { ReactComponent as CalendarAddOnIcon } from "../../../assets/icons/calendar-add-on.svg";
import { NewSchedule, Priority } from "../../../types/schedule";
import PriorityPicker from "./PriorityPicker";
import RepeatPicker from "./RepeatPicker";
import { getRepeatEndError } from "../data/repeatSchedules";

type ScheduleAddCardProps = {
  defaultDate: string;
  onAdd: (schedule: NewSchedule) => void;
};

function ScheduleAddCard({ defaultDate, onAdd }: ScheduleAddCardProps) {
  const [title, setTitle] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [priority, setPriority] = useState<Priority>("medium");
  const [repeat, setRepeat] = useState("없음");
  const [repeatEnd, setRepeatEnd] = useState("");

  const startDate = date || defaultDate;
  const isRepeat = repeat !== "없음";
  const repeatEndError = isRepeat ? getRepeatEndError(startDate, repeatEnd) : undefined;
  const canSave = title.trim() !== "" && !repeatEndError;

  const resetForm = () => {
    setTitle("");
    setDate("");
    setTime("");
    setPriority("medium");
    setRepeat("없음");
    setRepeatEnd("");
  };

  const handleSave = () => {
    if (!canSave) return;

    onAdd({
      title: title.trim(),
      date: startDate,
      time: time || undefined,
      priority,
      repeat: isRepeat ? repeat : undefined,
      repeatEnd: isRepeat && repeatEnd ? repeatEnd : undefined,
    });

    resetForm();
  };

  return (
    <ScheduleCard
      title="일정 추가"
      icon={
        <span className="flex h-[30px] w-[30px] items-center justify-center">
          <CalendarAddOnIcon className="h-[25px] w-[23.75px]" />
        </span>
      }
      background="pink"
    >
      <div className="mt-5 flex flex-col gap-5">
        <FormField label="제목 (필수)">
          <Input value={title} onChange={setTitle} placeholder="일정 제목" />
        </FormField>

        <div className="grid grid-cols-2 gap-2.5">
          <FormField label="날짜">
            <Input type="date" value={date} onChange={setDate} />
          </FormField>
          <FormField label="시간 (비우면 종일)">
            <Input type="time" value={time} onChange={setTime} />
          </FormField>
        </div>

        <div className="flex flex-col gap-2.5">
          <span className="text-small font-bold text-neutral-60">우선순위</span>
          <PriorityPicker value={priority} onChange={setPriority} />
        </div>

        <FormField label="반복">
          <RepeatPicker value={repeat} onChange={setRepeat} />
        </FormField>

        {isRepeat && (
          <FormField label="반복 종료일 (비우면 1년)" error={repeatEndError}>
            <Input type="date" value={repeatEnd} onChange={setRepeatEnd} />
          </FormField>
        )}
      </div>

      <div className="absolute inset-x-9 bottom-7">
        <Button fullWidth disabled={!canSave} onClick={handleSave}>
          일정 저장하기
        </Button>
      </div>
    </ScheduleCard>
  );
}

export default ScheduleAddCard;