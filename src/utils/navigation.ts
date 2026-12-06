// 라우터 도입 전 임시 이동: 사이드바 메뉴 이름 → 주소
// 아직 페이지가 없는 메뉴는 목록에 없어서 눌러도 이동하지 않는다.
export const MENU_PATHS: Record<string, string> = {
  홈: "/home",
  "일정 관리": "/schedules",
  "학습 설정": "/settings",
  "학습 자료 관리": "/materials",
  "캐릭터 설정": "/character",
};

// 주소로 바로 이동
export function navigateTo(path: string) {
  if (window.location.pathname !== path) {
    window.location.assign(path);
  }
}

// 사이드바 메뉴 이름으로 이동
export function navigateToMenu(label: string) {
  const path = MENU_PATHS[label];
  if (path) {
    navigateTo(path);
  }
}

// 로그아웃: 로그인 화면으로
// TODO: API 연동 시 토큰 삭제 등 세션 종료 처리 추가
export function logout() {
  window.location.assign("/login");
}