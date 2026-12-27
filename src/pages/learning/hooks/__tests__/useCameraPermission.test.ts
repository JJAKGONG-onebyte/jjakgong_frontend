import { act, renderHook, waitFor } from "@testing-library/react";
import { useCameraPermission } from "../useCameraPermission";

// 브라우저 API 흉내
type Listener = () => void;
function mockPermissionStatus(initial: PermissionState) {
  const listeners = new Set<Listener>();
  const status = {
    state: initial,
    addEventListener: (_: string, fn: Listener) => listeners.add(fn),
    removeEventListener: (_: string, fn: Listener) => listeners.delete(fn),
  };
  return {
    status,
    change(next: PermissionState) {
      status.state = next;
      listeners.forEach((fn) => fn());
    },
  };
}

const stopTrack = jest.fn();
const getUserMedia = jest.fn();
const query = jest.fn();

function setBrowser({ permissions = true, media = true } = {}) {
  Object.defineProperty(navigator, "mediaDevices", {
    configurable: true,
    value: media ? { getUserMedia } : undefined,
  });
  Object.defineProperty(navigator, "permissions", {
    configurable: true,
    value: permissions ? { query } : undefined,
  });
}

beforeEach(() => {
  jest.clearAllMocks();
  getUserMedia.mockResolvedValue({ getTracks: () => [{ stop: stopTrack }] });
  setBrowser();
});

test("브라우저에 저장된 권한 상태를 보여주고, 설정이 바뀌면 따라간다", async () => {
  const mock = mockPermissionStatus("granted");
  query.mockResolvedValue(mock.status);
  const { result } = renderHook(() => useCameraPermission());

  expect(result.current.permission).toBe("checking");
  await waitFor(() => expect(result.current.permission).toBe("granted"));
  expect(query).toHaveBeenCalledWith({ name: "camera" });

  act(() => mock.change("denied"));
  expect(result.current.permission).toBe("denied");
});

test("허용을 요청하면 카메라를 잠깐 켰다가 바로 끈다", async () => {
  query.mockResolvedValue(mockPermissionStatus("prompt").status);
  const { result } = renderHook(() => useCameraPermission());
  await waitFor(() => expect(result.current.permission).toBe("prompt"));

  let ok = false;
  await act(async () => {
    ok = await result.current.request();
  });
  expect(ok).toBe(true);
  expect(stopTrack).toHaveBeenCalled();
  expect(result.current.permission).toBe("granted");
});

test("요청을 거절하면 거부됨, 카메라가 없으면 사용 불가", async () => {
  query.mockResolvedValue(mockPermissionStatus("prompt").status);
  const { result } = renderHook(() => useCameraPermission());
  await waitFor(() => expect(result.current.permission).toBe("prompt"));

  getUserMedia.mockRejectedValueOnce(new DOMException("denied", "NotAllowedError"));
  await act(async () => {
    await result.current.request();
  });
  expect(result.current.permission).toBe("denied");

  getUserMedia.mockRejectedValueOnce(new DOMException("no camera", "NotFoundError"));
  await act(async () => {
    await result.current.request();
  });
  expect(result.current.permission).toBe("unavailable");
});

test("권한 조회 API가 없는 브라우저는 '확인 필요'로 둔다", async () => {
  setBrowser({ permissions: false });
  const { result } = renderHook(() => useCameraPermission());
  await waitFor(() => expect(result.current.permission).toBe("prompt"));
});

test("camera 권한 조회를 지원하지 않으면 '확인 필요'로 둔다", async () => {
  query.mockRejectedValue(new TypeError("camera not supported"));
  const { result } = renderHook(() => useCameraPermission());
  await waitFor(() => expect(result.current.permission).toBe("prompt"));
});

test("카메라 API가 없으면 사용 불가", () => {
  setBrowser({ media: false });
  const { result } = renderHook(() => useCameraPermission());
  expect(result.current.permission).toBe("unavailable");
});

test("팝업이 닫혀 있으면(active=false) 확인하지 않는다", () => {
  renderHook(() => useCameraPermission(false));
  expect(query).not.toHaveBeenCalled();
});
