import MainLayout from "../../components/MainLayout";
import ProfileEditCard from "./components/ProfileEditCard";
import MyCharacterCard from "./components/MyCharacterCard";
import ItemGrid from "./components/ItemGrid";
import CharacterAvatar from "../character/components/CharacterAvatar";
import { useUserProfile } from "../../contexts/UserProfileContext";
import { CHARACTER_ITEMS, getTabKeyOf } from "./data/characterItems";
import { CHARACTERS, characterGrowthMock as growth } from "./data/mypageMockData";
import { navigateTo, navigateToMenu } from "../../utils/navigation";

function MyPage() {
  const { profile } = useUserProfile();
  const character = CHARACTERS[profile.characterId];

  return (
    // 마이페이지는 사이드바 메뉴에 없어서 선택 표시 없음
    <MainLayout activeMenu="" onMenuClick={navigateToMenu} userName={profile.nickname}>
      <div className="grid grid-cols-1 gap-7 xl:grid-cols-[minmax(0,592fr)_minmax(0,1038fr)]">
        {/* 왼쪽: 회원 정보 수정 */}
        <div className="flex min-w-0 flex-col">
          <h1 className="text-base font-bold text-neutral-10">회원 정보 수정</h1>
          <div className="mt-5 flex-1">
            <ProfileEditCard />
          </div>
        </div>

        {/* 오른쪽: 내 캐릭터 + 아이템 */}
        <div className="flex min-w-0 flex-col">
          <h2 className="text-base font-bold text-neutral-10">내 캐릭터</h2>
          <div className="mt-5">
            <MyCharacterCard
              name={character.name}
              avatar={
                <CharacterAvatar
                  characterId={profile.characterId}
                  colorId={profile.characterColor}
                  equippedIds={profile.equippedItemIds}
                  className="w-full"
                />
              }
              level={growth.level}
              progressPercent={growth.progressPercent}
              minutesToNextLevel={growth.minutesToNextLevel}
              onCustomizeClick={() => navigateToMenu("캐릭터 설정")}
            />
          </div>

          <div className="mt-7 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 className="text-base font-bold text-neutral-10">보유 아이템</h2>
            <p className="text-small text-primary-10">아이템을 누르면 캐릭터 설정에서 바꿔 입을 수 있어요.</p>
          </div>
          <div className="mt-5">
            {/* 보기 전용: 착용 / 해제는 캐릭터 설정에서 (누른 아이템의 탭으로 이동) */}
            <ItemGrid
              items={CHARACTER_ITEMS}
              equippedIds={profile.equippedItemIds}
              onItemClick={(item) => navigateTo(`/character?tab=${getTabKeyOf(item.category)}`)}
            />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}

export default MyPage;
