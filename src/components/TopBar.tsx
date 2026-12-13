import { useEffect, useRef, useState } from "react";
import { ReactComponent as UserIcon } from "../assets/icons/user.svg";
import { ReactComponent as ChevronDownIcon } from "../assets/icons/chevron-down.svg";

export type TopBarMenuItem = {
  label: string;
  onClick: () => void;
};

type TopBarProps = {
  userName: string;
  /** 이름을 누르면 펼쳐지는 메뉴 (예: 마이페이지, 로그아웃) */
  menuItems?: TopBarMenuItem[];
};

function TopBar({ userName, menuItems = [] }: TopBarProps) {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // 바깥을 누르거나 Esc를 누르면 닫기
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: PointerEvent) => {
      if (!wrapperRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-[5] flex items-center justify-end gap-5 h-[84px] pr-12 shrink-0 bg-primary-90">
      <div ref={wrapperRef} className="relative">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-haspopup="menu"
          aria-expanded={open}
          className="flex items-center gap-3 text-small font-normal text-right text-neutral-10"
        >
          <span className="flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-neutral-60" />
            {userName}님
          </span>
          <ChevronDownIcon className={`w-3 h-3 text-neutral-60 transition-transform ${open ? "rotate-180" : ""}`} />
        </button>

        {open && menuItems.length > 0 && (
          <ul
            role="menu"
            className="absolute right-0 top-[calc(100%+10px)] min-w-[140px] overflow-hidden rounded-[10px] bg-white py-1 shadow-50"
          >
            {menuItems.map((item) => (
              <li key={item.label} role="none">
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setOpen(false);
                    item.onClick();
                  }}
                  className="w-full px-4 py-2.5 text-left text-caption text-neutral-10 hover:bg-primary-90 focus-visible:bg-primary-90 focus-visible:outline-none"
                >
                  {item.label}
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </header>
  );
}

export default TopBar;
