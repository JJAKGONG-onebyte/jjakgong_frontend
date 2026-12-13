import Modal from "../../../components/Modal";
import PdfViewer from "./PdfViewer";

type MaterialViewerModalProps = {
  open: boolean;
  onClose: () => void;
  fileName: string;
  file: File | null;
  loading: boolean;
};

// 영상 통화형 화면에서 "학습 자료 보기": 화면을 바꾸지 않고 자료를 팝업으로 잠깐 본다.
// 자료를 크게 계속 보려면 헤더의 "자료 집중" 모드로 전환한다.
function MaterialViewerModal({ open, onClose, fileName, file, loading }: MaterialViewerModalProps) {
  return (
    <Modal open={open} onClose={onClose} ariaLabel="학습 자료 보기" className="max-w-[1100px] p-4 sm:p-5">
      <div className="mb-3 flex items-center gap-3">
        <h2 className="text-body font-bold text-neutral-10">학습 자료</h2>
        <button type="button" onClick={onClose} aria-label="학습 자료 닫기" className="ml-auto h-6 w-6 shrink-0">
          <img src="/assets/learning/cancel.svg" alt="" className="h-6 w-6" />
        </button>
      </div>

      <div className="h-[min(78vh,820px)] min-h-[360px]">
        {/* 팝업이 열릴 때만 그린다 (닫혀 있는 동안 PDF를 불러오지 않도록) */}
        {open && <PdfViewer fileName={fileName} file={file} loading={loading} className="h-full" />}
      </div>
    </Modal>
  );
}

export default MaterialViewerModal;
