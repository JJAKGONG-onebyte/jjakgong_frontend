import { ReactNode } from "react";
import Sidebar from "./Sidebar";
import TopBar from "./TopBar";
import { logout, navigateTo } from "../utils/navigation";
import { useUserProfile } from "../contexts/UserProfileContext";

type MainLayoutProps = {
  children: ReactNode;
  activeMenu: string;
  onMenuClick: (label: string) => void;
  /** @deprecated 상단바 이름은 저장된 닉네임(UserProfileContext)을 보여줘요. 기존 페이지 호환용 */
  userName?: string;
  onLogout?: () => void;
};

function MainLayout({ children, activeMenu, onMenuClick, userName, onLogout = logout }: MainLayoutProps) {
  const { profile } = useUserProfile();

  return (
    <div className="flex h-screen bg-primary-90">
      <Sidebar activeMenu={activeMenu} onMenuClick={onMenuClick} onLogout={onLogout} />

      {/* TopBar와 내용이 같은 스크롤 상자 안에 → 오른쪽 끝이 항상 맞음 */}
      <div className="flex-1 min-w-0 overflow-y-auto [scrollbar-gutter:stable]">
        {/* 이름을 누르면 마이페이지 / 로그아웃 메뉴 */}
        <TopBar
          userName={profile.nickname || userName || ""}
          menuItems={[
            { label: "마이페이지", onClick: () => navigateTo("/mypage") },
            { label: "로그아웃", onClick: onLogout },
          ]}
        />

        <main className="pl-7 pr-10 pb-7">{children}</main>
      </div>
    </div>
  );
}

export default MainLayout;