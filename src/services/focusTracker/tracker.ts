// 집중 감지 클라이언트: 카메라 → MediaPipe 특징값(초당 5회) → AI 서버 WebSocket. 영상은 서버로 보내지 않습니다.
// 메시지 형식은 AI 서버 app/session.py 기준입니다. 사용법은 README.md 참고.
import { createLandmarker, toFeatures, Features, FaceLandmarkerLike, LandmarkerOptions } from "./features";

export const CALIBRATION_GUIDE = {
  SCREEN: "평소처럼 화면을 봐 주세요",
  MATERIAL: "평소처럼 책·노트를 봐 주세요",
} as const;

export type CalibrationPhase = keyof typeof CALIBRATION_GUIDE;
export type EventType = "AWAY" | "GAZE_OFF" | "DROWSY";
export type TrackerStatus = "connecting" | "calibration.required" | "calibration.ready" | "disconnected" | "closed";

export interface Reaction { reactionId: string; eventType: EventType }
export interface TrackerEvents {
  reaction: Reaction;                                        // 캐릭터 반응 표시
  reactionClear: { reactionId: string; reason: string };     // 반응 닫기 (RECOVERED / FALSE_POSITIVE)
  status: TrackerStatus;
  features: Features;                                        // 디버그·미리보기용 (초당 5회)
  error: { code: string | number; message: string };
}
export interface TrackerOptions {
  url: string;                       // 예: "wss://<AI 서버>/ws/focus"
  token: string;                     // 학습 시작 응답의 focusStream.token
  video?: HTMLVideoElement;          // 없으면 화면 밖 video를 만듭니다 (좌우반전하지 마세요)
  landmarker?: LandmarkerOptions;    // { vision } 또는 자체 호스팅 주소
  reconnect?: boolean;               // 기본 true
}
export interface CalibrateOptions {
  seconds?: number;                  // 기본 5
  minSamples?: number;               // 얼굴이 잡힌 프레임 최소 개수, 기본 10
  onProgress?: (p: { phase: CalibrationPhase; elapsed: number; seconds: number; samples: number }) => void;
}
/** reason: "NO_FACE"(얼굴이 안 보임) 또는 서버가 준 사유 */
export class CalibrationError extends Error {
  constructor(message: string, public reason: string) { super(message); this.name = "CalibrationError"; }
}

const FPS = 5;
const CLOSE_INVALID_TOKEN = 4001, CLOSE_SESSION_ENDED = 4009;

interface ServerMessage { type: string; data?: any } // eslint-disable-line @typescript-eslint/no-explicit-any
interface Waiter { test: (m: ServerMessage) => boolean; resolve: (m: ServerMessage) => void }

// 서버가 timezone 없는 로컬 시각(ISO)을 받습니다 (tools/simulator.py와 같은 형식)
const stamp = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, -1);

export class FocusTracker {
  /** start() 후: true면 캘리브레이션이 필요합니다. */
  needsCalibration: boolean | null = null;
  lastFeatures: Features | null = null;
  readonly video: HTMLVideoElement;

  private readonly o: TrackerOptions;
  private handlers: { [K in keyof TrackerEvents]?: Array<(d: TrackerEvents[K]) => void> } = {};
  private ws: WebSocket | null = null;
  private ticker: Worker | null = null;
  private stream: MediaStream | null = null;
  private landmarker: FaceLandmarkerLike | null = null;
  private waiters: Waiter[] = [];
  private calib: { samples: Features[] } | null = null;
  private reactionId: string | undefined;
  private busy = false;
  private paused = false;
  private ending = false;
  private retry = 0;
  private onClosed: (() => void) | null = null;

  constructor(options: TrackerOptions) {
    this.o = options;
    this.video = options.video ?? Object.assign(document.createElement("video"), { muted: true, playsInline: true });
  }

  on<K extends keyof TrackerEvents>(name: K, fn: (data: TrackerEvents[K]) => void): this {
    (this.handlers[name] ??= [] as never[]).push(fn as never);
    return this;
  }
  private emit<K extends keyof TrackerEvents>(name: K, data: TrackerEvents[K]) {
    (this.handlers[name] ?? []).forEach((fn) => (fn as (d: TrackerEvents[K]) => void)(data));
  }

  /** 카메라·모델·서버 연결. 서버의 첫 응답(기준값 유무)까지 기다립니다. 카메라 거부 시 예외. */
  async start(): Promise<"calibration.required" | "calibration.ready"> {
    this.stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } });
    this.video.srcObject = this.stream;
    await this.video.play();
    this.landmarker = await createLandmarker(this.o.landmarker);
    const first = this.connect();
    // 탭이 숨겨져도 200ms 주기를 유지하려고 Worker 타이머를 씁니다
    this.ticker = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${1000 / FPS})`])));
    this.ticker.onmessage = () => this.tick();
    return first;
  }

  /**
   * 캘리브레이션 한 단계. 사용자에게 CALIBRATION_GUIDE[phase]를 보여 준 뒤 호출하세요.
   * 얼굴이 보이는 프레임만 모아 끝에 한 번에 보냅니다. 실패하면 CalibrationError.
   */
  async calibrate(phase: CalibrationPhase, { seconds = 5, minSamples = 10, onProgress }: CalibrateOptions = {}) {
    if (this.calib) throw new Error("이미 캘리브레이션 중입니다.");
    const samples: Features[] = [];
    this.calib = { samples };
    const until = Date.now() + seconds * 1000;
    while (Date.now() < until) {
      await new Promise((r) => setTimeout(r, 200));
      onProgress?.({ phase, elapsed: seconds - (until - Date.now()) / 1000, seconds, samples: samples.length });
    }
    this.calib = null;
    if (samples.length < minSamples) throw new CalibrationError("얼굴이 잘 보이지 않아요", "NO_FACE");

    const result = this.waitFor((m) => (m.type === "calibration.done" || m.type === "calibration.failed") && m.data?.phase === phase, 10000);
    for (const features of samples) this.send("calibration.sample", { phase, features });
    this.send("calibration.complete", { phase });
    const m = await result;
    if (m.type === "calibration.failed") throw new CalibrationError(`캘리브레이션 실패: ${m.data.reason}`, String(m.data.reason));
    if (phase === "MATERIAL" || this.needsCalibration === false) this.needsCalibration = false;
  }

  /** 반응 버튼. reactionId를 생략하면 가장 최근 반응에 보냅니다. */
  falsePositive(reactionId = this.reactionId) { this.send("feedback.false_positive", { reactionId }); }
  confirm(reactionId = this.reactionId) { this.send("feedback.confirm", { reactionId }); }
  pause() { this.paused = true; this.send("detection.pause"); }      // 휴식
  resume() { this.paused = false; this.send("detection.resume"); }

  /** 학습 종료: 서버에 알리고 카메라·타이머를 정리합니다. */
  async end(): Promise<void> {
    this.ending = true;
    this.send("session.end");
    await new Promise<void>((resolve) => {
      const t = setTimeout(resolve, 3000);
      this.onClosed = () => { clearTimeout(t); resolve(); };
    });
    this.ticker?.terminate(); this.ticker = null;
    this.stream?.getTracks().forEach((t) => t.stop()); this.stream = null;
    this.ws = null;
  }

  // ===== 내부 =====

  private connect(): Promise<"calibration.required" | "calibration.ready"> {
    const ws = (this.ws = new WebSocket(`${this.o.url}?token=${encodeURIComponent(this.o.token)}`));
    this.emit("status", "connecting");
    return new Promise((resolve, reject) => {
      ws.onmessage = (e) => {
        const m = JSON.parse(e.data as string) as ServerMessage;
        this.waiters.slice().forEach((w) => w.test(m) && w.resolve(m));
        if (m.type === "calibration.required" || m.type === "calibration.ready") {
          this.needsCalibration = m.type === "calibration.required";
          this.retry = 0; this.emit("status", m.type); resolve(m.type);
        } else if (m.type === "reaction") {
          this.reactionId = m.data.reactionId; this.emit("reaction", m.data);
        } else if (m.type === "reaction.clear") {
          this.emit("reactionClear", m.data);
        } else if (m.type === "error") {
          this.emit("error", m.data);
        } else if (m.type === "session.closed") {
          this.emit("status", "closed");
        }
      };
      ws.onclose = (e) => {
        if (this.ws !== ws) return;
        this.onClosed?.();
        if (this.ending) return;
        if (e.code === CLOSE_INVALID_TOKEN || e.code === CLOSE_SESSION_ENDED) {
          const message = e.code === CLOSE_INVALID_TOKEN ? "토큰이 올바르지 않아요" : "이미 종료된 학습이에요";
          this.emit("error", { code: e.code, message });
          reject(new Error(message));
          return;
        }
        this.emit("status", "disconnected");
        reject(new Error("서버에 연결하지 못했어요"));
        if (this.o.reconnect !== false && this.retry++ < 20) {
          setTimeout(() => { if (!this.ending) this.connect().catch(() => undefined); }, 3000);
        }
      };
    });
  }

  private waitFor(test: Waiter["test"], ms: number): Promise<ServerMessage> {
    return new Promise((resolve, reject) => {
      const cleanup = () => { clearTimeout(timer); this.waiters = this.waiters.filter((x) => x !== w); };
      const w: Waiter = { test, resolve: (m) => { cleanup(); resolve(m); } };
      const timer = setTimeout(() => { cleanup(); reject(new Error("서버 응답 시간 초과")); }, ms);
      this.waiters.push(w);
    });
  }

  private send(type: string, data: Record<string, unknown> = {}) {
    if (this.ws?.readyState === WebSocket.OPEN) this.ws.send(JSON.stringify({ type, data: { ...data, timestamp: stamp() } }));
  }

  private tick() {
    if (this.busy || !this.landmarker || this.video.readyState < 2) return;
    this.busy = true;
    try {
      const f = toFeatures(this.landmarker.detectForVideo(this.video, performance.now()), this.video.videoWidth, this.video.videoHeight);
      this.lastFeatures = f;
      this.emit("features", f);
      if (this.calib) { if (f.facePresent) this.calib.samples.push(f); }   // 캘리브레이션 중에는 판정용 features를 보내지 않음
      else if (!this.paused) this.send("features", { features: f });
    } catch (e) { this.emit("error", { code: "TRACK", message: String(e) }); }
    this.busy = false;
  }
}
