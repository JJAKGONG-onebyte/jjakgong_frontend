import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from "react";
import {
  deleteMaterialFile,
  listMaterialFiles,
  renameMaterialFile,
  saveMaterialFile,
  StoredMaterialInfo,
} from "../services/materialFileStore";

export type MaterialItem = StoredMaterialInfo;

export type UploadResult = {
  uploadedIds: string[];
  errors: string[];
};

// 업로드 규칙
export const ACCEPTED_EXTENSIONS = [".pdf", ".txt"];
export const MAX_FILE_SIZE_MB = 20; // TODO: 기획 확정 후 수정
const MAX_FILE_SIZE = MAX_FILE_SIZE_MB * 1024 * 1024;

// "이번 학습에 사용" 선택 자료 (새로고침해도 유지)
const SELECTED_KEY = "jjakgong:selectedMaterialId";

function loadSelectedId(): string | null {
  try {
    return localStorage.getItem(SELECTED_KEY);
  } catch {
    return null;
  }
}

function saveSelectedId(id: string | null) {
  try {
    if (id) localStorage.setItem(SELECTED_KEY, id);
    else localStorage.removeItem(SELECTED_KEY);
  } catch {
    // 저장소를 쓸 수 없는 환경에서는 화면에서만 유지
  }
}

/** 업로드 가능한 파일인지 확인하고, 안 되면 사용자에게 보여줄 문구를 돌려준다. */
export function validateMaterialFile(file: File): string | null {
  const lowerName = file.name.toLowerCase();
  if (!ACCEPTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
    return "PDF 또는 TXT 파일만 올릴 수 있어요.";
  }
  if (file.size > MAX_FILE_SIZE) {
    return `${MAX_FILE_SIZE_MB}MB 이하 파일만 올릴 수 있어요.`;
  }
  if (file.size === 0) {
    return "빈 파일은 올릴 수 없어요.";
  }
  return null;
}

/** 파일 이름에서 확장자(.pdf / .txt)를 뺀 부분 */
export function splitExtension(name: string) {
  const dot = name.lastIndexOf(".");
  return dot > 0 ? { base: name.slice(0, dot), ext: name.slice(dot) } : { base: name, ext: "" };
}

type MaterialsContextValue = {
  materials: MaterialItem[];
  loading: boolean;
  selectedId: string | null;
  selectedMaterial: MaterialItem | null;
  /** 여러 파일을 올린다. 올라간 자료 ID와 실패한 파일의 안내 문구를 돌려준다. */
  upload: (files: File[]) => Promise<UploadResult>;
  remove: (id: string) => Promise<void>;
  rename: (id: string, name: string) => Promise<void>;
  /** "이번 학습에 사용" 선택/해제 */
  toggleSelect: (id: string) => void;
};

const MaterialsContext = createContext<MaterialsContextValue | null>(null);

/**
 * 학습 자료 목록 · 업로드 · 삭제 · 이름 변경 · 선택을 앱 전체에서 함께 쓰는 상태.
 * 학습 자료 관리 페이지, 학습 시작 팝업, 홈 '오늘의 학습 자료' 카드가 같은 목록을 본다.
 * 파일은 services/materialFileStore(IndexedDB)에 저장된다.
 * TODO(백엔드 연동): materialFileStore 함수들만 API 호출로 바꾸면 된다.
 */
export function MaterialsProvider({ children }: { children: ReactNode }) {
  const [materials, setMaterials] = useState<MaterialItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(loadSelectedId);

  const refresh = useCallback(async () => {
    const list = await listMaterialFiles();
    setMaterials(list);
    setLoading(false);
    // 저장소에서 사라진 자료가 선택돼 있으면 선택 해제
    setSelectedId((prev) => {
      if (prev && !list.some((m) => m.id === prev)) {
        saveSelectedId(null);
        return null;
      }
      return prev;
    });
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const upload = useCallback(
    async (files: File[]): Promise<UploadResult> => {
      const uploadedIds: string[] = [];
      const errors: string[] = [];
      for (const file of files) {
        const error = validateMaterialFile(file);
        if (error) {
          errors.push(`${file.name}: ${error}`);
          continue;
        }
        try {
          uploadedIds.push(await saveMaterialFile(file));
        } catch {
          errors.push(`${file.name}: 저장하지 못했어요. 시크릿 모드 등 저장소를 쓸 수 없는 환경인지 확인해주세요.`);
        }
      }
      await refresh();
      return { uploadedIds, errors };
    },
    [refresh]
  );

  const remove = useCallback(
    async (id: string) => {
      await deleteMaterialFile(id);
      await refresh();
    },
    [refresh]
  );

  const rename = useCallback(
    async (id: string, name: string) => {
      await renameMaterialFile(id, name);
      await refresh();
    },
    [refresh]
  );

  // 이미 선택된 자료를 다시 누르면 선택 해제 (자료 없이 학습 가능)
  const toggleSelect = useCallback((id: string) => {
    setSelectedId((prev) => {
      const next = prev === id ? null : id;
      saveSelectedId(next);
      return next;
    });
  }, []);

  const value = useMemo(() => {
    const selectedMaterial = materials.find((m) => m.id === selectedId) ?? null;
    return { materials, loading, selectedId, selectedMaterial, upload, remove, rename, toggleSelect };
  }, [materials, loading, selectedId, upload, remove, rename, toggleSelect]);

  return <MaterialsContext.Provider value={value}>{children}</MaterialsContext.Provider>;
}

/** 어느 화면에서든 학습 자료 목록을 읽고 바꿀 때 사용 */
export function useMaterials() {
  const context = useContext(MaterialsContext);
  if (!context) {
    throw new Error("useMaterials는 MaterialsProvider 안에서만 사용할 수 있어요.");
  }
  return context;
}
