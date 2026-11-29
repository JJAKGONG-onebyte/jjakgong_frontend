import { useState } from "react";
import MainLayout from "../../components/MainLayout";
import HomeBanner from "./components/HomeBanner";
import TodayMaterialsCard from "./components/TodayMaterialsCard";
import CharacterCard from "./components/CharacterCard";
import TodayStudyTimeCard from "./components/TodayStudyTimeCard";
import StreakCard from "./components/StreakCard";
import RecentRecordsCard from "./components/RecentRecordsCard";
import { homeMockData as mock } from "./data/homeMockData";
import { navigateTo, navigateToMenu } from "../../utils/navigation";
import StartLearningModal, { getLearningPath } from "../learning/components/StartLearningModal";
import { MaterialItem, useMaterials } from "../../contexts/MaterialsContext";
import { formatFileSize } from "../../utils/formatFileSize";
import { HomeMaterial } from "../../types/home";

// 홈 카드에 보여줄 최근 자료 개수
const HOME_MATERIAL_COUNT = 5;

// 학습 자료 목록 → 홈 카드 표시 형식
function toHomeMaterial(material: MaterialItem): HomeMaterial {
  const d = new Date(material.savedAt);
  const pad = (n: number) => String(n).padStart(2, "0");
  return {
    id: material.id,
    type: material.name.toLowerCase().endsWith(".txt") ? "txt" : "pdf",
    name: material.name,
    size: formatFileSize(material.size),
    date: `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`,
  };
}

function HomePage() {
  const [showStartModal, setShowStartModal] = useState(false);
  const { materials } = useMaterials();

  return (
    <MainLayout activeMenu="홈" onMenuClick={navigateToMenu} userName={mock.userName}>
      <div className="pt-[9px]">
        <div className="h-[203px]">
          <HomeBanner />
        </div>

        <div className="mt-9 grid grid-cols-3 gap-[30px]">
          <div className="h-[720px]">
            <TodayMaterialsCard
              materials={materials.slice(0, HOME_MATERIAL_COUNT).map(toHomeMaterial)}
              onMoreClick={() => navigateTo("/materials")}
              onUploadClick={() => navigateTo("/materials")}
            />
          </div>

          <div className="h-[720px]">
            <CharacterCard subject={mock.todaySubject} onStartLearning={() => setShowStartModal(true)} />
          </div>

          <div className="flex flex-col gap-[30px]">
            <div className="h-[220px]">
              <TodayStudyTimeCard minutes={mock.todayStudyMinutes} goalMinutes={mock.goalMinutes} />
            </div>
            <div className="h-[220px]">
              <StreakCard days={mock.streakDays} />
            </div>
            <div className="h-[220px]">
              <RecentRecordsCard records={mock.recentRecords} />
            </div>
          </div>
        </div>
      </div>

      <StartLearningModal
        open={showStartModal}
        onClose={() => setShowStartModal(false)}
        onStart={(options) => {
          window.location.href = getLearningPath(options);
        }}
      />
    </MainLayout>
  );
}

export default HomePage;