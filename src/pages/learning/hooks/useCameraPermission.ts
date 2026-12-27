import { useCallback, useEffect, useRef, useState } from "react";

/**
 * 카메라 권한 상태
 * - checking: 브라우저에 확인 중
 * - granted: 허용됨
 * - prompt: 아직 묻지 않음 (켜면 브라우저가 허용 여부를 물어봄)
 * - denied: 거부됨 (브라우저 설정에서 직접 허용해야 함)
 * - unavailable: 이 브라우저/기기에서 카메라를 쓸 수 없음 (카메라 없음 포함)
 */
export type CameraPermission = "checking" | "granted" | "prompt" | "denied" | "unavailable";

const hasGetUserMedia = () => typeof navigator !== "undefined" && Boolean(navigator.mediaDevices?.getUserMedia);

/**
 * 웹캠 권한을 실제로 확인한다. (학습 시작 팝업의 "권한 : 허용됨/거부됨")
 * Permissions API 를 지원하면 화면을 띄운 채로 브라우저 설정 변경도 따라간다.
 * 지원하지 않는 브라우저에서는 "prompt"로 두고, request() 결과로 정한다.
 */
export function useCameraPermission(active = true) {
  const [permission, setPermission] = useState<CameraPermission>(() =>
    hasGetUserMedia() ? "checking" : "unavailable"
  );
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!active || !hasGetUserMedia()) return;
    let status: PermissionStatus | null = null;
    let cancelled = false;
    const sync = () => {
      if (!cancelled && status) setPermission(status.state as CameraPermission);
    };

    if (!navigator.permissions?.query) {
      setPermission("prompt");
      return;
    }

    navigator.permissions
      // "camera"는 TS 기본 타입(PermissionName)에 없어서 단언한다
      .query({ name: "camera" as PermissionName })
      .then((result) => {
        status = result;
        sync();
        result.addEventListener("change", sync);
      })
      .catch(() => {
        // camera 조회를 지원하지 않는 브라우저 (예: 구버전 Firefox)
        if (!cancelled) setPermission("prompt");
      });

    return () => {
      cancelled = true;
      status?.removeEventListener("change", sync);
    };
  }, [active]);

  /** 브라우저 권한 창을 띄워 허용을 요청한다. 확인만 하고 카메라는 바로 끈다. 허용되면 true */
  const request = useCallback(async (): Promise<boolean> => {
    if (!hasGetUserMedia()) {
      setPermission("unavailable");
      return false;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      stream.getTracks().forEach((track) => track.stop());
      if (mountedRef.current) setPermission("granted");
      return true;
    } catch (error) {
      const name = error instanceof DOMException ? error.name : "";
      // 카메라가 없거나 다른 앱이 쓰는 중이면 권한 문제가 아니다
      const next: CameraPermission =
        name === "NotFoundError" || name === "NotReadableError" || name === "OverconstrainedError"
          ? "unavailable"
          : "denied";
      if (mountedRef.current) setPermission(next);
      return false;
    }
  }, []);

  return { permission, request };
}
