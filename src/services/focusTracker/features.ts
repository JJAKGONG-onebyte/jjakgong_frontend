// MediaPipe FaceLandmarker 결과 → CONTRIBUTING.md "특징값 정의". 입력 영상은 좌우반전하지 않은 원본이어야 합니다.

export interface Features {
  facePresent: boolean;
  headYaw: number | null;
  headPitch: number | null;
  headRoll: number | null;
  leftEyeOpenness: number | null;
  rightEyeOpenness: number | null;
  irisOffsetX: number | null;
  irisOffsetY: number | null;
  mouthOpenness: number | null;
  faceSize: number | null;
}

// @mediapipe/tasks-vision 의 타입 중 쓰는 부분만 (패키지를 설치하지 않아도 이 파일은 컴파일됩니다)
interface Landmark { x: number; y: number }
export interface FaceResult {
  faceLandmarks?: Landmark[][];
  facialTransformationMatrixes?: { data: ArrayLike<number> }[];
  faceBlendshapes?: { categories: { categoryName: string; score: number }[] }[];
}
export interface FaceLandmarkerLike {
  detectForVideo(video: HTMLVideoElement, timestampMs: number): FaceResult;
}
export interface VisionModule {
  FaceLandmarker: { createFromOptions(fileset: never, options: never): Promise<FaceLandmarkerLike> };
  FilesetResolver: { forVisionTasks(wasmUrl: string): Promise<unknown> };
}

export interface LandmarkerOptions {
  /** `import * as vision from "@mediapipe/tasks-vision"` 를 넘기면 CDN 없이 npm 패키지를 씁니다 (권장). */
  vision?: VisionModule;
  /** vision을 안 넘길 때 불러올 주소 (기본: jsdelivr CDN) */
  visionUrl?: string;
  /** wasm 폴더 주소 (기본: jsdelivr). 자체 호스팅하면 예: "/mediapipe/wasm" */
  wasmUrl?: string;
  /** face_landmarker.task 주소 (기본: Google 저장소) */
  modelUrl?: string;
}

const VISION = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/vision_bundle.mjs";
const WASM = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.4.0/wasm";
const MODEL = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";

export async function createLandmarker(options: LandmarkerOptions = {}): Promise<FaceLandmarkerLike> {
  const { visionUrl = VISION, wasmUrl = WASM, modelUrl = MODEL } = options;
  const vision: VisionModule = options.vision ?? ((await import(/* webpackIgnore: true */ visionUrl)) as VisionModule);
  const fileset = await vision.FilesetResolver.forVisionTasks(wasmUrl);
  return vision.FaceLandmarker.createFromOptions(fileset as never, {
    baseOptions: { modelAssetPath: modelUrl },
    runningMode: "VIDEO",
    numFaces: 1,
    outputFaceBlendshapes: true,
    outputFacialTransformationMatrixes: true,
  } as never);
}

const EMPTY: Features = {
  facePresent: false, headYaw: null, headPitch: null, headRoll: null,
  leftEyeOpenness: null, rightEyeOpenness: null, irisOffsetX: null, irisOffsetY: null,
  mouthOpenness: null, faceSize: null,
};
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const round = (v: number, d = 3) => Math.round(v * 10 ** d) / 10 ** d;
const deg = (r: number) => (r * 180) / Math.PI;

/** 변환 행렬(4x4, column-major). yaw: 사용자 오른쪽 +, pitch: 숙이면 −, roll: 사용자 오른쪽으로 기울이면 + */
export function headPose(m: ArrayLike<number>) {
  const norm = (x: number, y: number, z: number) => { const n = Math.hypot(x, y, z); return [x / n, y / n, z / n]; };
  const up = norm(m[4], m[5], m[6]);
  const fwd = norm(m[8], m[9], m[10]);
  return {
    headYaw: round(deg(Math.atan2(-fwd[0], fwd[2])), 1),
    headPitch: round(deg(Math.asin(clamp(fwd[1], -1, 1))), 1),
    headRoll: round(deg(Math.atan2(-up[0], up[1])), 1),
  };
}

/** 두 눈 평균. X: 사용자 오른쪽 +, Y: 위 +. 눈꼬리를 잇는 축 기준이라 고개를 기울여도 값이 섞이지 않음 */
export function irisOffset(lm: Landmark[], w: number, h: number) {
  const eye = (iris: number, a: number, b: number): [number, number] => {
    const p = (i: number): [number, number] => [lm[i].x * w, lm[i].y * h];
    const [ix, iy] = p(iris), [ax, ay] = p(a), [bx, by] = p(b);
    const half = Math.hypot(bx - ax, by - ay) / 2;
    const ux = (bx - ax) / (2 * half), uy = (by - ay) / (2 * half);
    const dx = ix - (ax + bx) / 2, dy = iy - (ay + by) / 2;
    return [-(dx * ux + dy * uy) / half, (dx * uy - dy * ux) / half];
  };
  const r = eye(468, 33, 133);  // 사용자 오른눈
  const l = eye(473, 362, 263); // 사용자 왼눈
  return {
    irisOffsetX: round(clamp((r[0] + l[0]) / 2, -1, 1)),
    irisOffsetY: round(clamp((r[1] + l[1]) / 2, -1, 1)),
  };
}

export function toFeatures(result: FaceResult, width: number, height: number): Features {
  const lm = result.faceLandmarks?.[0];
  const matrix = result.facialTransformationMatrixes?.[0]?.data;
  const shapes = result.faceBlendshapes?.[0]?.categories;
  if (!lm || !matrix || !shapes) return { ...EMPTY };
  const s: Record<string, number> = Object.fromEntries(shapes.map((c) => [c.categoryName, c.score]));
  const xs = lm.map((p) => p.x), ys = lm.map((p) => p.y);
  const area = (Math.max(...xs) - Math.min(...xs)) * (Math.max(...ys) - Math.min(...ys));
  return {
    facePresent: true,
    ...headPose(matrix),
    leftEyeOpenness: round(1 - s.eyeBlinkLeft),
    rightEyeOpenness: round(1 - s.eyeBlinkRight),
    ...irisOffset(lm, width, height),
    mouthOpenness: round(s.jawOpen),
    faceSize: round(clamp(area, 0, 1)), // 얼굴 사각형 넓이 / 화면 넓이
  };
}
