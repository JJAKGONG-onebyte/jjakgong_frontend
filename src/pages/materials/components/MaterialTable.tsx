import { KeyboardEvent, MutableRefObject, useEffect, useRef, useState } from "react";
import Button from "../../../components/Button";
import CheckCircle from "../../../components/CheckCircle";
import { MaterialItem, splitExtension } from "../../../contexts/MaterialsContext";

type MaterialTableProps = {
  materials: MaterialItem[];
  loading?: boolean;
  selectedId: string | null;
  onSelect: (id: string) => void;
  /** 새 이름으로 저장. 실패하면 안내 문구를 돌려준다. */
  onRename: (id: string, name: string) => Promise<string | null>;
  onDelete: (material: MaterialItem) => void;
};

const headCell = "whitespace-nowrap px-5 py-3 text-left text-small font-normal text-neutral-60";
const bodyCell = "px-5 py-4 text-small";
const smallButton = "shrink-0 whitespace-nowrap !border-neutral-60 !text-neutral-60 !font-normal";

const MAX_NAME_LENGTH = 100;

function formatDate(time: number) {
  const d = new Date(time);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** 이름 변경 입력창: 확장자는 그대로 두고 앞부분만 바꾼다. Enter 저장 · Esc 취소 */
function RenameField({
  material,
  saveRef,
  onSave,
  onCancel,
}: {
  material: MaterialItem;
  /** 관리 칸의 [저장] 버튼에서도 같은 저장 동작을 부르기 위한 연결 */
  saveRef: MutableRefObject<(() => void) | null>;
  onSave: (name: string) => Promise<string | null>;
  onCancel: () => void;
}) {
  const { base, ext } = splitExtension(material.name);
  const [value, setValue] = useState(base);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.select();
  }, []);

  const save = async () => {
    if (saving) return;
    const trimmed = value.trim();
    if (!trimmed) {
      setError("이름을 입력해주세요.");
      return;
    }
    if (trimmed === base) {
      onCancel(); // 바뀐 게 없으면 그냥 닫기
      return;
    }
    setSaving(true);
    const result = await onSave(`${trimmed}${ext}`);
    setSaving(false);
    if (result) setError(result);
  };

  saveRef.current = save;

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.nativeEvent.isComposing) {
      e.preventDefault();
      save();
    } else if (e.key === "Escape") {
      e.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center gap-2">
        <input
          ref={inputRef}
          value={value}
          maxLength={MAX_NAME_LENGTH}
          onChange={(e) => {
            setValue(e.target.value);
            setError(null);
          }}
          onKeyDown={handleKeyDown}
          aria-label="새 파일 이름"
          aria-invalid={Boolean(error)}
          className="h-9 w-full min-w-0 rounded-[10px] border-2 border-primary-10 bg-white px-3 text-small text-neutral-10 outline-none"
        />
        <span className="shrink-0 text-neutral-60">{ext}</span>
      </div>
      {error && <p role="alert" className="text-caption text-ter-80">{error}</p>}
    </div>
  );
}

function MaterialTable({ materials, loading = false, selectedId, onSelect, onRename, onDelete }: MaterialTableProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const saveRef = useRef<(() => void) | null>(null);

  return (
    <section className="rounded-[15px] bg-gradient-to-b from-white to-gradient-3 px-[38px] py-7 shadow-50">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] border-collapse">
          <thead>
            <tr className="border-b border-neutral-90">
              <th scope="col" className={`${headCell} w-[46%]`}>파일명</th>
              <th scope="col" className={`${headCell} w-[17%]`}>업로드일</th>
              <th scope="col" className={`${headCell} w-[17%]`}>이번 학습에 사용</th>
              <th scope="col" className={headCell}>관리</th>
            </tr>
          </thead>

          <tbody>
            {materials.map((material) => {
              const selected = material.id === selectedId;
              const editing = material.id === editingId;
              return (
                <tr
                  key={material.id}
                  className={`border-b border-neutral-90 last:border-b-0 transition-colors
                    ${selected ? "bg-gradient-3" : ""}`}
                >
                  <td className={`${bodyCell} text-neutral-10`}>
                    {editing ? (
                      <RenameField
                        material={material}
                        saveRef={saveRef}
                        onSave={async (name) => {
                          const error = await onRename(material.id, name);
                          if (!error) setEditingId(null);
                          return error;
                        }}
                        onCancel={() => setEditingId(null)}
                      />
                    ) : (
                      <span className="break-all">{material.name}</span>
                    )}
                  </td>
                  <td className={`${bodyCell} whitespace-nowrap text-neutral-60`}>{formatDate(material.savedAt)}</td>
                  <td className={`${bodyCell} text-primary-10`}>
                    <CheckCircle
                      checked={selected}
                      onClick={() => onSelect(material.id)}
                      label={selected ? "선택" : undefined}
                      ariaLabel={`${material.name} 이번 학습에 사용`}
                    />
                  </td>
                  <td className={bodyCell}>
                    <div className="flex gap-2">
                      {editing ? (
                        <>
                          <Button variant="outline" size="sm" className={smallButton} onClick={() => saveRef.current?.()}>
                            저장
                          </Button>
                          <Button variant="outline" size="sm" className={smallButton} onClick={() => setEditingId(null)}>
                            취소
                          </Button>
                        </>
                      ) : (
                        <>
                          <Button
                            variant="outline"
                            size="sm"
                            className={smallButton}
                            onClick={() => setEditingId(material.id)}
                          >
                            이름 변경
                          </Button>
                          <Button variant="outline" size="sm" className={smallButton} onClick={() => onDelete(material)}>
                            삭제
                          </Button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {loading ? (
        <p className="py-10 text-center text-small text-neutral-60">자료를 불러오는 중이에요...</p>
      ) : (
        materials.length === 0 && (
          <p className="py-10 text-center text-small text-neutral-60">
            아직 올린 자료가 없어요. 위에서 PDF · TXT 파일을 올려보세요.
          </p>
        )
      )}
    </section>
  );
}

export default MaterialTable;
