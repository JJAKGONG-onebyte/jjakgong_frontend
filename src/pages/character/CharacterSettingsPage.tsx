import { useEffect, useState } from "react";
import MainLayout from "../../components/MainLayout";
import Button from "../../components/Button";
import CategoryTabs from "./components/CategoryTabs";
import CharacterPreview from "./components/CharacterPreview";
import ColorPalette from "./components/ColorPalette";
import ItemGrid from "../mypage/components/ItemGrid";
import ExpBar from "../mypage/components/ExpBar";
import { useUserProfile } from "../../contexts/UserProfileContext";
import { CHARACTER_ITEMS, ITEM_TABS, toggleEquipIds } from "../mypage/data/characterItems";
import { CHARACTERS, characterGrowthMock as growth } from "../mypage/data/mypageMockData";
import { navigateToMenu } from "../../utils/navigation";
import { ReactComponent as CharacterIcon } from "../../assets/icons/character.svg";

const BUBBLE_TEXT = "학습 활동을 통해 다양한 꾸미기 아이템을 얻을 수 있어!";

function CharacterSettingsPage() {
  const { profile, saveAppearance } = useUserProfile();
  const character = CHARACTERS[profile.characterId];

  // 저장하기 전까지는 미리보기에서만 바뀐다
  const [draftIds, setDraftIds] = useState(profile.equippedItemIds);
  // 마이페이지에서 아이템을 눌러 오면 ?tab=<탭> 으로 그 탭부터 보여줌
  const [tabKey, setTabKey] = useState(() => {
    const fromUrl = new URLSearchParams(window.location.search).get("tab");
    return ITEM_TABS.some((t) => t.key === fromUrl) ? (fromUrl as string) : ITEM_TABS[0].key;
  });
  const [draftColor, setDraftColor] = useState(profile.characterColor);
  const [saved, setSaved] = useState(false);

  // 다른 화면(마이페이지 등)에서 착용 상태가 바뀌면 맞춰줌
  useEffect(() => {
    setDraftIds(profile.equippedItemIds);
  }, [profile.equippedItemIds]);
  useEffect(() => {
    setDraftColor(profile.characterColor);
  }, [profile.characterColor]);

  useEffect(() => {
    if (!saved) return;
    const timer = window.setTimeout(() => setSaved(false), 2000);
    return () => window.clearTimeout(timer);
  }, [saved]);

  const tab = ITEM_TABS.find((t) => t.key === tabKey) ?? ITEM_TABS[0];
  const tabItems = CHARACTER_ITEMS.filter((item) => tab.categories.includes(item.category));
  const changed =
    draftColor !== profile.characterColor ||
    draftIds.length !== profile.equippedItemIds.length ||
    draftIds.some((id) => !profile.equippedItemIds.includes(id));

  return (
    <MainLayout activeMenu="캐릭터 설정" onMenuClick={navigateToMenu}>
      <h1 className="text-base font-bold text-neutral-10">캐릭터 설정</h1>

      <div className="mt-5 grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,1.6fr)_minmax(320px,1fr)]">
        {/* 왼쪽: 미리보기 */}
        <section className="flex flex-col items-center rounded-[15px] bg-neutral-100 px-[38px] py-7 shadow-50">
          <p className="text-small text-neutral-70">미리보기</p>
          <div className="mt-5 w-full">
            <CharacterPreview
              characterId={profile.characterId}
              colorId={draftColor}
              equippedIds={draftIds}
              bubbleText={BUBBLE_TEXT}
            />
          </div>
          <p className="mt-6 text-body font-bold text-neutral-10">
            {character.name} · Lv.{growth.level}
          </p>
          <ExpBar percent={growth.progressPercent} className="mt-3 max-w-[540px]" />
        </section>

        {/* 오른쪽: 아이템 고르기 */}
        <section className="flex flex-col rounded-[15px] bg-gradient-to-b from-white to-gradient-3 px-7 py-7 shadow-50">
          {/* TODO(디자인): 피그마 제목이 "오늘 일정"으로 되어 있어 임시 제목 사용 */}
          <h2 className="flex items-center gap-2 text-small font-bold text-neutral-10">
            <CharacterIcon className="h-5 w-5" />
            꾸미기 아이템
          </h2>

          <CategoryTabs
            tabs={ITEM_TABS.map((t) => ({ key: t.key, label: t.label }))}
            value={tab.key}
            onChange={setTabKey}
            className="mt-4"
          />

          <div className="mt-3">
            <ItemGrid
              key={tab.key} // 탭을 바꾸면 1페이지부터
              items={tabItems}
              equippedIds={draftIds}
              onToggleEquip={(id) => setDraftIds((prev) => toggleEquipIds(prev, id))}
              pageSize={6}
              columnsClassName="grid-cols-3"
              size="sm"
              bare
            />
          </div>

          <span className="mt-6 self-start rounded-full bg-primary-10 px-[14px] py-1 text-caption font-bold text-white">
            색상
          </span>
          <div className="mt-4">
            <ColorPalette value={draftColor} onChange={setDraftColor} />
          </div>

          <div className="mt-auto flex flex-col gap-2 pt-7">
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant="outline"
                size="lg"
                className="!border-neutral-60 !font-normal !text-neutral-10"
                onClick={() => {
                  setDraftIds(profile.equippedItemIds);
                  setDraftColor(profile.characterColor);
                }}
              >
                되돌리기
              </Button>
              <Button
                size="lg"
                onClick={() => {
                  saveAppearance({ equippedItemIds: draftIds, characterColor: draftColor });
                  setSaved(true);
                }}
              >
                저장하기
              </Button>
            </div>
            <p role="status" className="min-h-[21px] text-center text-caption text-primary-10">
              {saved ? "저장되었어요!" : changed ? "저장하면 마이페이지에도 반영돼요." : ""}
            </p>
          </div>
        </section>
      </div>
    </MainLayout>
  );
}

export default CharacterSettingsPage;
