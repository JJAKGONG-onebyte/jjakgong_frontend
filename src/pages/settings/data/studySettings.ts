export type TimerMode = "study" | "break";

/** 캐릭터 단속 강도: 집중이 흐트러졌을 때 캐릭터가 얼마나 자주 알려줄지 */
export type Strictness = "loose" | "normal" | "strict";

export const STRICTNESS_OPTIONS: { value: Strictness; label: string; description: string }[] = [
  { value: "loose", label: "느슨", description: "오래 자리를 비우거나 졸 때만 알려줘요." },
  { value: "normal", label: "보통", description: "집중이 흐트러지면 알려줘요." },
  { value: "strict", label: "엄격", description: "조금만 딴짓해도 바로 알려줘요." },
];

export type StudySettings = {
  studyMinutes: number;
  breakMinutes: number;
  webcamTracking: boolean;
  strictness: Strictness;
};

// 모드별 설정 범위와 기본값
export const TIMER_CONFIG: Record<
  TimerMode,
  { label: string; min: number; max: number; defaultMinutes: number; presets: number[] }
> = {
  study: { label: "학습 시간", min: 5, max: 180, defaultMinutes: 50, presets: [25, 50, 90] },
  break: { label: "휴식 시간", min: 1, max: 60, defaultMinutes: 10, presets: [5, 10, 15] },
};

export const DEFAULT_SETTINGS: StudySettings = {
  studyMinutes: TIMER_CONFIG.study.defaultMinutes,
  breakMinutes: TIMER_CONFIG.break.defaultMinutes,
  webcamTracking: true,
  strictness: "normal",
};

export const clampMinutes = (mode: TimerMode, minutes: number) => {
  const { min, max } = TIMER_CONFIG[mode];
  return Math.min(max, Math.max(min, Math.round(minutes)));
};

// 백엔드 API가 생기기 전까지는 브라우저(localStorage)에 저장
export const STUDY_SETTINGS_STORAGE_KEY = "jjakgong:studySettings";

export function loadStudySettings(): StudySettings {
  try {
    const raw = localStorage.getItem(STUDY_SETTINGS_STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;

    const parsed = JSON.parse(raw) as Partial<StudySettings>;
    return {
      studyMinutes: clampMinutes("study", parsed.studyMinutes ?? DEFAULT_SETTINGS.studyMinutes),
      breakMinutes: clampMinutes("break", parsed.breakMinutes ?? DEFAULT_SETTINGS.breakMinutes),
      webcamTracking: parsed.webcamTracking ?? DEFAULT_SETTINGS.webcamTracking,
      strictness: STRICTNESS_OPTIONS.some((o) => o.value === parsed.strictness)
        ? (parsed.strictness as Strictness)
        : DEFAULT_SETTINGS.strictness,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveStudySettings(settings: StudySettings) {
  try {
    localStorage.setItem(STUDY_SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // 저장소를 쓸 수 없는 환경(시크릿 모드 등)에서는 무시
  }
}
