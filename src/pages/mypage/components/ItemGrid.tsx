import { useState } from "react";
import Chip from "../../../components/Chip";
import { CharacterItem } from "../data/characterItems";

type ItemGridProps = {
  items: CharacterItem[];
  equippedIds: string[];
  onToggleEquip: (itemId: string) => void;
  /** 한 페이지 아이템 수 (마이페이지 8개, 캐릭터 설정 6개) */
  pageSize?: number;
  /** 열 개수 클래스 */
  columnsClassName?: string;
  /** 카드 크기: md = 마이페이지, sm = 캐릭터 설정 */
  size?: "md" | "sm";
  /** 바깥 카드(배경 · 그림자) 없이 목록만 */
  bare?: boolean;
};

const cardSizeStyles = {
  md: { card: "gap-3 px-3 pb-5 pt-6", image: "h-[96px]", name: "text-small" },
  sm: { card: "gap-2 px-2 pb-3 pt-4", image: "h-[56px]", name: "text-caption" },
};

// 이전 / 다음 버튼: 누를 수 있으면 파란색, 끝 페이지면 회색 테두리
function PageButton({ label, enabled, onClick }: { label: string; enabled: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!enabled}
      className={`h-[30px] rounded-full px-[14px] text-caption transition-colors ${
        enabled
          ? "bg-primary-10 font-bold text-white"
          : "cursor-not-allowed border border-neutral-60 bg-neutral-100 text-neutral-60"
      }`}
    >
      {label}
    </button>
  );
}

function ItemGrid({
  items,
  equippedIds,
  onToggleEquip,
  pageSize = 8,
  columnsClassName = "grid-cols-2 md:grid-cols-4",
  size = "md",
  bare = false,
}: ItemGridProps) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const visible = items.slice(page * pageSize, (page + 1) * pageSize);
  const styles = cardSizeStyles[size];

  return (
    <section
      className={bare ? "" : "rounded-[15px] bg-gradient-to-b from-white to-gradient-3 px-[38px] py-7 shadow-50"}
    >
      <ul className={`grid gap-4 ${columnsClassName}`}>
        {visible.map((item) => {
          const equipped = equippedIds.includes(item.id);
          return (
            <li
              key={item.id}
              className={`flex flex-col items-center rounded-[15px] border-2 transition-colors ${styles.card} ${
                equipped ? "border-primary-10 bg-white shadow-50" : "border-neutral-60 bg-neutral-100"
              }`}
            >
              <div className={`flex w-full items-center justify-center ${styles.image}`}>
                <img src={item.image} alt="" className="max-h-full max-w-[85%] object-contain" />
              </div>
              <p className={`text-center text-neutral-10 ${styles.name}`}>{item.name}</p>
              <Chip selected={equipped} onClick={() => onToggleEquip(item.id)}>
                {equipped ? "착용중" : "착용"}
              </Chip>
            </li>
          );
        })}
      </ul>

      {pageCount > 1 && (
        <div className={`flex items-center justify-center gap-3 ${size === "sm" ? "mt-4" : "mt-6"}`}>
          <PageButton label="이전" enabled={page > 0} onClick={() => setPage((p) => p - 1)} />
          <span className="text-caption font-bold text-primary-10" aria-live="polite">
            {page + 1} / {pageCount}
          </span>
          <PageButton label="다음" enabled={page < pageCount - 1} onClick={() => setPage((p) => p + 1)} />
        </div>
      )}
    </section>
  );
}

export default ItemGrid;
