import { act, fireEvent, render, screen } from "@testing-library/react";
import LearningPage from "../LearningPage";
import { UserProfileProvider } from "../../../contexts/UserProfileContext";
import { MaterialsProvider } from "../../../contexts/MaterialsContext";

// 화면 배치·상태 흐름만 본다 (PDF 렌더링·실제 카메라·실시간 반응은 제외)
jest.mock("../components/PdfViewer", () => (props: { fileName: string }) => <div>PDF:{props.fileName}</div>);
jest.mock("../components/WebcamView", () => (props: { enabled: boolean }) => (
  <div>{props.enabled ? "웹캠 켜짐" : "웹캠 꺼짐"}</div>
));
jest.mock("../../../services/characterReactionService", () => ({
  REACTION_PRIORITY: { drowsy: 50, away: 40, gaze: 30, break: 20, complete: 15, start: 10 },
  subscribeCharacterReactions: () => () => {},
  sendReactionFeedback: async () => {},
}));
jest.mock("../../../services/chatService", () => ({
  askQuestion: async () => ({ answer: "목업 답변이에요." }),
}));

beforeAll(() => {
  Element.prototype.scrollIntoView = () => {};
  window.scrollTo = () => {};
});

beforeEach(() => sessionStorage.clear());

// 렌더링 후 자료 목록 · 자료 파일을 비동기로 불러오는 것까지 기다린다
const renderAt = async (url: string) => {
  window.history.replaceState(null, "", url);
  render(
    <UserProfileProvider>
      <MaterialsProvider>
        <LearningPage />
      </MaterialsProvider>
    </UserProfileProvider>
  );
  // 비동기 불러오기(IndexedDB)가 끝나며 생기는 상태 변경을 act 안에서 마무리한다
  // eslint-disable-next-line testing-library/no-unnecessary-act
  await act(async () => {});
};

const modeButton = (label: string) => screen.getByRole("button", { name: label }) as HTMLButtonElement;

test("주소로 처음 모드를 정한다", async () => {
  await renderAt("/studyB?material=m1");
  expect(screen.getByText("PDF:운영체제_강의자료.pdf")).toBeTruthy();
  expect(modeButton("자료 집중").getAttribute("aria-pressed")).toBe("true");
});

test("모드를 바꿔도 새로고침 없이 카메라 상태와 AI 문답 대화가 이어진다", async () => {
  await renderAt("/studyA?material=m1&character=kkongi");

  // 영상 통화형에서 카메라를 끄고 질문을 보낸다
  fireEvent.click(screen.getByText(/카메라\(집중 트래킹\) ON/));
  expect(screen.getByText("웹캠 꺼짐")).toBeTruthy();
  fireEvent.change(screen.getByLabelText("AI에게 질문하기"), { target: { value: "프로세스가 뭐야?" } });
  fireEvent.click(screen.getByText("전송"));
  expect(await screen.findByText("목업 답변이에요.")).toBeTruthy();

  // 자료 집중형으로 전환
  fireEvent.click(screen.getByText("자료 집중"));

  expect(screen.getByText("PDF:운영체제_강의자료.pdf")).toBeTruthy();
  expect(window.location.pathname).toBe("/studyB");
  expect(window.location.search).toBe("?material=m1&character=kkongi"); // 다른 주소 값은 그대로
  expect(screen.getByText("웹캠 꺼짐")).toBeTruthy();
  expect(screen.getByText("집중 트래킹 OFF")).toBeTruthy();
  expect(screen.getByText("프로세스가 뭐야?")).toBeTruthy();
  expect(screen.getByText("목업 답변이에요.")).toBeTruthy();

  // 다시 영상 통화형으로
  fireEvent.click(screen.getByText("영상 통화"));
  expect(window.location.pathname).toBe("/studyA");
  expect(screen.getByText("학습 자료 보기")).toBeTruthy();
  expect(screen.getByText("목업 답변이에요.")).toBeTruthy();
});

test("자료 없이 학습 중이면 자료 집중형으로 바꿀 수 없다", async () => {
  await renderAt("/studyA");
  expect(modeButton("자료 집중").disabled).toBe(true);
  fireEvent.click(screen.getByText("자료 집중"));
  expect(window.location.pathname).toBe("/studyA");
});
