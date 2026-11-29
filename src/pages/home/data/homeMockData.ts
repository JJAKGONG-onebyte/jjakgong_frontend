import { HomeRecord } from "../../../types/home";

// 홈 화면 목업 데이터 (API 연동 전까지)
export const homeMockData = {
  userName: "송 눈송",


  todaySubject: "운영체제",

  todayStudyMinutes: 0,
  goalMinutes: 50,

  streakDays: 5,

  recentRecords: [
    { id: 1, date: "26.09.20", title: "운영체제 기초 개념 학습", minutes: 32 },
  ] as HomeRecord[],
};