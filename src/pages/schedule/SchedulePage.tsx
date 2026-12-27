import { useState } from "react";
import MainLayout from "../../components/MainLayout";
import TodayScheduleCard from "./components/TodayScheduleCard";
import CalendarCard from "./components/CalendarCard";
import ScheduleAddCard from "./components/ScheduleAddCard";
import ScheduleFormModal from "./components/ScheduleFormModal";
import RepeatScopeModal, { RepeatScope } from "./components/RepeatScopeModal";
import DeleteScheduleModal from "./components/DeleteScheduleModal";
import DayScheduleModal from "./components/DayScheduleModal";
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
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [openedDate, setOpenedDate] = useState<string | null>(null);

  const todaySchedules = schedules.filter((schedule) => schedule.date === mock.today);
  const editingSchedule = schedules.find((schedule) => schedule.id === editingId);
  const deletingSchedule = schedules.find((schedule) => schedule.id === deletingId);
  const isDeletingRepeat = deletingSchedule?.repeatGroupId !== undefined;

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
      if (target.repeat === edited.repeat && target.repeatEnd === edited.repeatEnd) {
        return prev.map((schedule) => (schedule.id === target.id ? { ...schedule, ...edited } : schedule));
      }

      const others = prev.filter((schedule) => {
        const isSameGroup =
          target.repeatGroupId !== undefined && schedule.repeatGroupId === target.repeatGroupId;
        const isLater = schedule.date > target.date;
        return schedule.id !== target.id && !(isSameGroup && isLater);
      });
      const [first, ...rest] = createSchedules(edited, getNextId(prev), target.repeatGroupId);
      return [...others, { ...first, done: target.done }, ...rest];
    });
  };

  const openEditModal = (id: number) => {
    setOpenedDate(null);
    setEditingId(id);
  };

  const openDeleteModal = (id: number) => {
    setEditingId(null);
    setDeletingId(id);
  };

  const deleteSchedule = (target: Schedule, scope: RepeatScope) => {
    setSchedules((prev) =>
      prev.filter((schedule) =>
        scope === "all" ? schedule.repeatGroupId !== target.repeatGroupId : schedule.id !== target.id
      )
    );
    setDeletingId(null);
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
                onScheduleClick={openEditModal}
                onMoreClick={setOpenedDate}
              />
            </div>
          </div>

          <div className="h-[896px] w-[410px] shrink-0">
            <ScheduleAddCard defaultDate={mock.today} onAdd={addSchedule} />
          </div>
        </div>
      </div>

      {openedDate && (
        <DayScheduleModal
          open
          onClose={() => setOpenedDate(null)}
          date={openedDate}
          schedules={schedules.filter((schedule) => schedule.date === openedDate)}
          onScheduleClick={openEditModal}
        />
      )}
      {editingSchedule && (
        <ScheduleFormModal
          key={editingSchedule.id}
          open
          onClose={() => setEditingId(null)}
          schedule={editingSchedule}
          onSave={(edited) => updateSchedule(editingSchedule, edited)}
          onDelete={() => openDeleteModal(editingSchedule.id)}
        />
      )}
      {deletingSchedule && isDeletingRepeat && (
        <RepeatScopeModal
          open
          onClose={() => setDeletingId(null)}
          onDelete={(scope) => deleteSchedule(deletingSchedule, scope)}
        />
      )}
      {deletingSchedule && !isDeletingRepeat && (
        <DeleteScheduleModal
          open
          onClose={() => setDeletingId(null)}
          onDelete={() => deleteSchedule(deletingSchedule, "this")}
        />
      )}
    </MainLayout>
  );
}

export default SchedulePage;