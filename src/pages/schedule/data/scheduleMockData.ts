import { Schedule } from "../../../types/schedule";
import { addDays, toDateString } from "../../../utils/date";

const now = new Date();
const dateFromToday = (days: number) => toDateString(addDays(now, days));

export const scheduleMockData = {
  userName: "송 눈송",

  today: dateFromToday(0),
  calendarYear: now.getFullYear(),
  calendarMonth: now.getMonth() + 1,

  schedules: [
    { id: 1, title: "데이터베이스 과제 제출", date: dateFromToday(0), time: "14:00", priority: "high", done: false },
    { id: 2, title: "자격증 문제 풀이", date: dateFromToday(0), priority: "medium", done: false },
    { id: 3, title: "영어 단어 복습", date: dateFromToday(0), time: "20:00", priority: "low", done: true },
    { id: 4, title: "자격증 문제 풀이", date: dateFromToday(-1), priority: "medium", done: true },
    { id: 5, title: "영어 단어 복습", date: dateFromToday(-1), priority: "low", done: true },
    { id: 6, title: "자격증 문제 풀이", date: dateFromToday(1), priority: "medium", done: false },
    { id: 7, title: "생활법률 기말고사", date: dateFromToday(5), priority: "high", done: false },
    { id: 8, title: "영어 단어 복습", date: dateFromToday(7), priority: "low", done: false },
  ] as Schedule[],
};