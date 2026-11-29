import { ChangeEvent, DragEvent, useRef, useState } from "react";
import Button from "../../../components/Button";
import { ReactComponent as UploadIcon } from "../../../assets/icons/upload.svg";
import { ACCEPTED_EXTENSIONS, MAX_FILE_SIZE_MB, UploadResult } from "../../../contexts/MaterialsContext";

type UploadDropzoneProps = {
  /** 고른 파일들을 올리고, 결과(올라간 ID · 실패 안내)를 돌려준다. */
  onUpload: (files: File[]) => Promise<UploadResult>;
};

function UploadDropzone({ onUpload }: UploadDropzoneProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const handleFiles = async (fileList: FileList | null) => {
    const files = Array.from(fileList ?? []);
    if (files.length === 0 || uploading) return;

    setUploading(true);
    setErrors([]);
    try {
      setErrors((await onUpload(files)).errors);
    } finally {
      setUploading(false);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLElement>) => {
    // 안쪽 요소로 옮겨갈 때는 무시하고, 영역 밖으로 나갔을 때만 해제
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLElement>) => {
    e.preventDefault();
    setDragging(false);
    handleFiles(e.dataTransfer.files);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    handleFiles(e.target.files);
    e.target.value = ""; // 같은 파일을 다시 골라도 동작하도록
  };

  return (
    <section
      aria-label="학습 자료 업로드"
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`flex flex-col items-center justify-center gap-4 rounded-[15px] border-2 border-dashed shadow-50
        px-6 py-8 text-center transition-colors
        ${dragging ? "border-primary-10 bg-primary-90" : "border-gradient-1 bg-neutral-90/60"}`}
    >
      <p className="text-small text-neutral-60">
        {dragging
          ? "여기에 놓으면 업로드돼요."
          : `PDF · TXT 파일을 끌어다 놓거나 [자료 업로드]를 눌러주세요. (${MAX_FILE_SIZE_MB}MB 이하 · 업로드는 선택 사항)`}
      </p>

      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_EXTENSIONS.join(",")}
        multiple
        hidden
        onChange={handleInputChange}
      />
      <Button
        size="md"
        icon={<UploadIcon className="h-[18px] w-[18px]" />}
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
      >
        {uploading ? "업로드 중..." : "자료 업로드"}
      </Button>

      {errors.length > 0 && (
        <ul role="alert" className="flex flex-col gap-1 text-caption text-ter-80">
          {errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default UploadDropzone;
