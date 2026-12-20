export type Priority = "high" | "medium" | "low";

export type Schedule = {
  id: number;
  title: string;
  date: string;
  time?: string;
  dueDate?: string;
  priority: Priority;
  done: boolean;
  repeat?: string;
  repeatGroupId?: number;
};

export type NewSchedule = Omit<Schedule, "id" | "done" | "repeatGroupId">;