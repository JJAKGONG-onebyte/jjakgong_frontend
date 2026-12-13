import type { CharacterId } from "../../../contexts/UserProfileContext";
import CharacterAvatar from "./CharacterAvatar";

type CharacterPreviewProps = {
  characterId: CharacterId;
  colorId: string;
  equippedIds: string[];
  bubbleText: string;
};

function CharacterPreview({ characterId, colorId, equippedIds, bubbleText }: CharacterPreviewProps) {
  return (
    <div className="flex justify-center">
      {/* 미리보기 상자 (말풍선은 상자 왼쪽 위에 걸치게) */}
      <div className="relative w-full max-w-[440px]">
        <div className="absolute right-[calc(100%-56px)] top-[16%] z-20 w-[190px] break-keep rounded-[10px] bg-white px-4 py-3 text-center font-handwriting text-caption leading-[22px] text-neutral-10 shadow-50">
          {bubbleText}
          <span className="absolute -bottom-2 right-8 h-4 w-4 rotate-45 bg-white" aria-hidden="true" />
        </div>

        <div className="rounded-[15px] border-2 border-gradient-1/40 bg-white px-[10%] pb-6 pt-10 shadow-50">
          <CharacterAvatar
            characterId={characterId}
            colorId={colorId}
            equippedIds={equippedIds}
            className="w-full"
            ariaLabel="착용 미리보기"
          />
          {/* 바닥 그림자 */}
          <div className="mx-auto mt-2 h-3 w-1/2 rounded-full bg-neutral-90/80 blur-[2px]" aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export default CharacterPreview;
