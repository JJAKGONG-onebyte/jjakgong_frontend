import { useState } from "react";
import Chip from "../../../components/Chip";
import { CharacterItem } from "../data/characterItems";

type ItemGridProps = {
  items: CharacterItem[];
  equippedIds: string[];
  onToggleEquip: (itemId: string) => void;
};

const PAGE_SIZE = 8;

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

function ItemGrid({ items, equippedIds, onToggleEquip }: ItemGridProps) {
  const [page, setPage] = useState(0);
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const visible = items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <section className="rounded-[15px] bg-gradient-to-b from-white to-gradient-3 px-[38px] py-7 shadow-50">
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {visible.map((item) => {
          const equipped = equippedIds.includes(item.id);
          return (
            <li
              key={item.id}
              className={`flex flex-col items-center gap-3 rounded-[15px] border-2 px-3 pb-5 pt-6 transition-colors ${
                equipped ? "border-primary-10 bg-white shadow-50" : "border-neutral-60 bg-neutral-100"
              }`}
            >
              <div className="flex h-[96px] w-full items-center justify-center">
                <img src={item.image} alt="" className="max-h-full max-w-[85%] object-contain" />
              </div>
              <p className="text-center text-small text-neutral-10">{item.name}</p>
              <Chip selected={equipped} onClick={() => onToggleEquip(item.id)}>
                {equipped ? "착용중" : "착용"}
              </Chip>
            </li>
          );
        })}
      </ul>

      {pageCount > 1 && (
        <div className="mt-6 flex items-center justify-center gap-3">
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
