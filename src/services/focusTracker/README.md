# focusTracker (프론트용 집중 감지 모듈, TypeScript)

카메라 → MediaPipe 특징값(초당 5회) → AI 서버 WebSocket. **영상은 서버로 보내지 않습니다.**
담당: 성유민. 메시지 형식은 AI 서버 `app/session.py`와 같습니다.

## 사용법
```tsx
import * as vision from "@mediapipe/tasks-vision";
import { FocusTracker, CALIBRATION_GUIDE, CalibrationError } from "../services/focusTracker";

const tracker = new FocusTracker({
  url: process.env.REACT_APP_AI_WS_URL!,
  token: focusStreamToken,            // 학습 시작 응답의 focusStream.token
  landmarker: { vision },             // npm 패키지를 넘기면 CDN 없이 동작
});

tracker
  .on("reaction", ({ reactionId, eventType }) => showCharacterReaction(eventType, reactionId)) // AWAY | GAZE_OFF | DROWSY
  .on("reactionClear", ({ reason }) => hideCharacterReaction())                                // RECOVERED | FALSE_POSITIVE
  .on("error", ({ code, message }) => console.warn(code, message))
  .on("status", (s) => console.log(s)); // connecting / calibration.required / calibration.ready / disconnected / closed

await tracker.start();                  // 카메라 권한 → 모델 → 서버 연결. 카메라 거부·토큰 오류 시 예외
if (tracker.needsCalibration) {
  showGuide(CALIBRATION_GUIDE.SCREEN);  // "평소처럼 화면을 봐 주세요"
  await tracker.calibrate("SCREEN", { onProgress: ({ elapsed, seconds }) => setProgress(elapsed / seconds) });
  showGuide(CALIBRATION_GUIDE.MATERIAL);
  await tracker.calibrate("MATERIAL");
}

// 캐릭터 반응 카드의 버튼
tracker.falsePositive();    // 오탐이에요 (가장 최근 반응)
tracker.confirm();          // 맞아요
tracker.pause(); tracker.resume();   // 휴식
await tracker.end();        // 학습 종료: 서버에 알리고 카메라를 끔
```

`calibrate()`는 얼굴이 안 보이거나 서버가 거절하면 `CalibrationError`(`err.reason`)를 던집니다.
그때는 안내를 다시 보여 주고 같은 단계를 다시 부르면 됩니다.

### React에서 쓸 때
- `useEffect` 안에서 만들고 cleanup에서 `tracker.end()`를 부르세요.
- 개발 모드의 `<React.StrictMode>`는 effect를 두 번 실행해 카메라·연결이 두 번 시작됩니다. `useRef`로 한 번만 만들거나 개발 중에만 StrictMode를 끄세요.
- 미리보기를 보여 주려면 `<video ref>`를 `video` 옵션으로 넘기고, **화면 표시에만** CSS `transform: scaleX(-1)`을 쓰세요.

## 동작 순서
1. 연결하면 서버가 `calibration.ready`(기준값 있음) 또는 `calibration.required`를 보냅니다.
2. 캘리브레이션은 SCREEN → MATERIAL 순서. 두 단계 모두 끝나야 판정이 시작됩니다.
3. 이후 초당 5회 `features`가 자동 전송됩니다. 캘리브레이션 중과 휴식 중에는 보내지 않습니다.
4. 서버가 `reaction`을 보내면 이벤트가 옵니다. 버튼을 누르면 `reactionId`가 자동으로 붙습니다.
5. 연결이 끊기면 3초 간격으로 20번까지 다시 연결합니다 (토큰 오류 4001·종료된 세션 4009는 재연결 안 함).

## 주의
- 카메라 영상은 **좌우반전하지 마세요.** 넘기는 `video`가 원본이어야 `headYaw` 부호가 맞습니다.
- 다른 탭을 보고 있어도 초당 5회가 유지됩니다(Worker 타이머).
- wasm과 모델 파일은 기본으로 CDN에서 받습니다. 자체 호스팅하려면 `node_modules/@mediapipe/tasks-vision/wasm`을 `public/mediapipe/wasm`에,
  [face_landmarker.task](https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task)를
  `public/mediapipe/`에 두고 `landmarker: { vision, wasmUrl: "/mediapipe/wasm", modelUrl: "/mediapipe/face_landmarker.task" }`로 넘기세요.
- 이 모듈은 수집 도구(AI 레포 `tools/collector/features.js`)와 **같은 계산**입니다. 계산 방식을 바꾸면 두 곳을 같이 고치세요.

## 특징값 정의 (브라우저 ↔ AI 서버, 반드시 일치)
`CONTRIBUTING.md` 표에 더해, 구현이 따르는 값입니다. 바꾸면 판정이 틀어지니 바꿀 때 꼭 공유하세요.

| 값 | 구현 |
|---|---|
| `headYaw/Pitch/Roll` | 변환 행렬에서 계산. 오른쪽 +, 숙이면 −, 오른쪽 기울임 + (도) |
| `left/rightEyeOpenness` | 1 − eyeBlink. 뜬 눈 약 0.9, 감으면 0에 가까움 |
| `irisOffsetX/Y` | 두 눈 평균. X는 사용자 오른쪽 +, Y는 위 +. 눈꼬리를 잇는 축 기준이라 고개를 기울여도 섞이지 않음 |
| `mouthOpenness` | jawOpen |
| `faceSize` | 얼굴 사각형 넓이 / 화면 넓이 |
| 얼굴 없음 | `facePresent: false`, 나머지 `null` |
