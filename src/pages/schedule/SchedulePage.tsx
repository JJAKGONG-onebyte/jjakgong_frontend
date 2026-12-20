import { useState } from "react";
import MainLayout from "../../components/MainLayout";
import TodayScheduleCard from "./components/TodayScheduleCard";
import CalendarCard from "./components/CalendarCard";
import ScheduleAddCard from "./components/ScheduleAddCard";
import ScheduleFormModal from "./components/ScheduleFormModal";
import RepeatScopeModal from "./components/RepeatScopeModal";
import DeleteScheduleModal from "./components/DeleteScheduleModal";
import EmptyScheduleModal from "./components/EmptyScheduleModal";
import { scheduleMockData as mock } from "./data/scheduleMockData";
import { createSchedules } from "./data/repeatSchedules";
import { navigateToMenu } from "../../utils/navigation";
import { NewSchedule, Schedule } from "../../types/schedule";

function getNextId(schedules: Schedule[]) {
  return Math.max(0, ...schedules.map((schedule) => schedule.id)) + 1;
}

function SchedulePage() {
  const [schedules, setSchedules] = useState<Schedule[]>(mock.schedules);
  const [editingId, setEditingId] = useState<number | null>(null);

  const todaySchedules = schedules.filter((schedule) => schedule.date === mock.today);
  const editingSchedule = schedules.find((schedule) => schedule.id === editingId);

  const toggleDone = (id: number) => {
    setSchedules((prev) =>
      prev.map((schedule) => (schedule.id === id ? { ...schedule, done: !schedule.done } : schedule))
    );
  };

  const addSchedule = (newSchedule: NewSchedule) => {
    setSchedules((prev) => [...prev, ...createSchedules(newSchedule, getNextId(prev))]);
  };

  const updateSchedule = (target: Schedule, edited: NewSchedule) => {
    setSchedules((prev) => {
      if (target.repeat === edited.repeat) {
        return prev.map((schedule) => (schedule.id === target.id ? { ...schedule, ...edited } : schedule));
      }

      const others = prev.filter((schedule) => {
        const isSameGroup =
          target.repeatGroupId !== undefined && schedule.repeatGroupId === target.repeatGroupId;
        const isLater = schedule.date > target.date;
        return schedule.id !== target.id && !(isSameGroup && isLater);
      });
      const [first, ...rest] = createSchedules(edited, getNextId(prev));
      return [...others, { ...first, done: target.done }, ...rest];
    });
  };

  const previewModal = new URLSearchParams(window.location.search).get("modal");
  const closePreview = () => {
    window.location.href = "/schedules";
  };

  return (
    <MainLayout activeMenu="일정 관리" onMenuClick={navigateToMenu} userName={mock.userName}>
      <div className="pt-[9px]">
        <h1 className="text-base font-bold text-neutral-10">일정 관리</h1>

        <div className="mt-[19px] flex gap-[30px]">
          <div className="flex min-w-0 flex-1 flex-col gap-[30px]">
            <div className="h-[213px]">
              <TodayScheduleCard schedules={todaySchedules} onToggleDone={toggleDone} />
            </div>
            <div className="h-[653px]">
              <CalendarCard
                initialYear={mock.calendarYear}
                initialMonth={mock.calendarMonth}
                today={mock.today}
                schedules={schedules}
                onScheduleClick={setEditingId}
              />
            </div>
          </div>

          <div className="h-[896px] w-[410px] shrink-0">
            <ScheduleAddCard defaultDate={mock.today} onAdd={addSchedule} />
          </div>
        </div>
      </div>

      {editingSchedule && (
        <ScheduleFormModal
          key={editingSchedule.id}
          open
          onClose={() => setEditingId(null)}
          schedule={editingSchedule}
          onSave={(edited) => updateSchedule(editingSchedule, edited)}
        />
      )}
      <RepeatScopeModal open={previewModal === "repeat"} onClose={closePreview} />
      <DeleteScheduleModal open={previewModal === "delete"} onClose={closePreview} />
      <EmptyScheduleModal open={previewModal === "empty"} onClose={closePreview} />
    </MainLayout>
  );
}

export default SchedulePage;