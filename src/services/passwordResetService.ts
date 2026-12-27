// 비밀번호 재설정 (백엔드 API가 나오기 전까지 목업)
//
// 흐름: 메일 요청(/login/reset) → 메일의 링크(/login/reset/new?token=...) → 새 비밀번호 입력 → 변경 완료
//
// TODO(백엔드 연동):
//   - requestResetEmail → 재설정 메일 보내기 API
//   - verifyResetToken → 재설정 토큰 확인 API (만료 · 사용된 토큰이면 false)
//   - changePassword   → 새 비밀번호 저장 API

export const MIN_PASSWORD_LENGTH = 8;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_PATTERN.test(email.trim());
}

/** 가입한 이메일로 재설정 링크 메일을 보낸다. (목업: 항상 성공) */
export async function requestResetEmail(email: string): Promise<void> {
  await sleep(400);
  if (!isValidEmail(email)) throw new Error("이메일 형식이 올바르지 않아요.");
}

/** 재설정 링크가 아직 쓸 수 있는지 확인한다. (목업: 토큰이 없거나 "expired"면 만료) */
export async function verifyResetToken(token: string | null): Promise<boolean> {
  await sleep(200);
  return Boolean(token) && token !== "expired";
}

/** 새 비밀번호로 바꾼다. 실패하면 에러를 던진다. */
export async function changePassword(token: string, newPassword: string): Promise<void> {
  await sleep(400);
  if (!token || newPassword.length < MIN_PASSWORD_LENGTH) {
    throw new Error("비밀번호를 바꾸지 못했어요.");
  }
}

/** 새 비밀번호 입력값 검사. 문제가 없으면 null */
export function validateNewPassword(password: string, confirm: string): { password?: string; confirm?: string } | null {
  const errors: { password?: string; confirm?: string } = {};
  if (password.length < MIN_PASSWORD_LENGTH) errors.password = `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 입력해 주세요.`;
  if (!confirm) errors.confirm = "비밀번호를 한 번 더 입력해 주세요.";
  else if (password !== confirm) errors.confirm = "비밀번호가 서로 달라요.";
  return Object.keys(errors).length > 0 ? errors : null;
}
