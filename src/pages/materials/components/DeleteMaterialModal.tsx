import { useState } from "react";
import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import { MaterialItem } from "../../../contexts/MaterialsContext";

type DeleteMaterialModalProps = {
  material: MaterialItem | null; // null이면 닫힘
  onClose: () => void;
  onConfirm: (material: MaterialItem) => Promise<void>;
};

function DeleteMaterialModal({ material, onClose, onConfirm }: DeleteMaterialModalProps) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleClose = () => {
    if (deleting) return;
    setError(null);
    onClose();
  };

  const handleConfirm = async () => {
    if (!material) return;
    setDeleting(true);
    setError(null);
    try {
      await onConfirm(material);
      onClose();
    } catch {
      setError("삭제하지 못했어요. 잠시 후 다시 시도해주세요.");
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Modal
      open={material !== null}
      onClose={handleClose}
      ariaLabel="학습 자료 삭제"
      className="flex min-h-[191px] max-w-[960px] flex-col justify-center px-[38px] py-7"
    >
      <h2 className="text-body font-bold text-neutral-10">자료를 삭제할까요?</h2>
      <p className="mt-6 text-caption text-neutral-60">
        삭제해도 이미 만든 문제와 풀이 기록은 유지돼요.
        <br />
        자료와의 연결만 해제돼요.
      </p>
      {error && <p role="alert" className="mt-2 text-caption text-ter-80">{error}</p>}

      <div className="mt-3 flex justify-end gap-2">
        <Button
          variant="outline"
          size="sm"
          className="!border-neutral-60 !text-small !text-neutral-60 !font-normal"
          onClick={handleClose}
          disabled={deleting}
        >
          취소
        </Button>
        <Button variant="danger" size="sm" className="!text-small" onClick={handleConfirm} disabled={deleting}>
          {deleting ? "삭제 중..." : "삭제"}
        </Button>
      </div>
    </Modal>
  );
}

export default DeleteMaterialModal;
