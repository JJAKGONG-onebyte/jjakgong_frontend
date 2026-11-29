import { useState } from "react";
import MainLayout from "../../components/MainLayout";
import UploadDropzone from "./components/UploadDropzone";
import MaterialTable from "./components/MaterialTable";
import SelectedMaterialBanner from "./components/SelectedMaterialBanner";
import DeleteMaterialModal from "./components/DeleteMaterialModal";
import { MaterialItem, useMaterials } from "../../contexts/MaterialsContext";
import { materialsMockData as mock } from "./data/materialsMockData";
import { navigateToMenu } from "../../utils/navigation";

type MaterialsPageProps = {
  onMenuClick?: (label: string) => void;
};

function MaterialsPage({ onMenuClick = navigateToMenu }: MaterialsPageProps) {
  const { materials, loading, selectedId, selectedMaterial, upload, remove, rename, toggleSelect } = useMaterials();
  const [deleteTarget, setDeleteTarget] = useState<MaterialItem | null>(null);

  const handleRename = async (id: string, name: string) => {
    try {
      await rename(id, name);
      return null;
    } catch {
      return "이름을 바꾸지 못했어요. 잠시 후 다시 시도해주세요.";
    }
  };

  return (
    <MainLayout activeMenu="학습 자료 관리" onMenuClick={onMenuClick} userName={mock.userName}>
      <h1 className="text-base font-bold text-neutral-10">학습 자료</h1>

      <div className="mt-5 flex flex-col gap-7">
        <UploadDropzone onUpload={upload} />
        <MaterialTable
          materials={materials}
          loading={loading}
          selectedId={selectedId}
          onSelect={toggleSelect}
          onRename={handleRename}
          onDelete={setDeleteTarget}
        />
        <SelectedMaterialBanner materialName={selectedMaterial?.name ?? null} />
      </div>

      <DeleteMaterialModal
        material={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={(material) => remove(material.id)}
      />
    </MainLayout>
  );
}

export default MaterialsPage;
