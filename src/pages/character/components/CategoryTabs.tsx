type CategoryTabsProps = {
  tabs: { key: string; label: string }[];
  value: string;
  onChange: (key: string) => void;
  className?: string;
};

/** 머리 · 헤어 · 상의 · 하의 · 액세서리 탭 (선택 = 파란 배경, 나머지 = 회색 테두리) */
function CategoryTabs({ tabs, value, onChange, className = "" }: CategoryTabsProps) {
  return (
    <div role="tablist" aria-label="아이템 종류" className={`flex flex-wrap gap-2 ${className}`}>
      {tabs.map((tab) => {
        const selected = tab.key === value;
        return (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(tab.key)}
            className={`h-[30px] rounded-full px-[14px] text-caption transition-colors ${
              selected
                ? "bg-primary-10 font-bold text-white"
                : "border border-neutral-60 bg-neutral-100 text-neutral-60"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}

export default CategoryTabs;
