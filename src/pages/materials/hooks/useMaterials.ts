import { useCallback, useEffect, useState } from "react";
import {
  deleteMaterialFile,
  listMaterialFiles,
  renameMaterialFile,
  saveMaterialFile,
  StoredMaterialInfo,
} from "../../../services/materialFileStore";

export type MaterialItem = StoredMaterialInfo;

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

/**
 * 학습 자료 목록 · 업로드 · 삭제 · 이름 변경 · 선택을 관리한다.
 * 파일은 services/materialFileStore(IndexedDB)에 저장된다.
 */
export function useMaterials() {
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

  /** 여러 파일을 올린다. 실패한 파일의 안내 문구 목록을 돌려준다. */
  const upload = useCallback(
    async (files: File[]): Promise<string[]> => {
      const errors: string[] = [];
      for (const file of files) {
        const error = validateMaterialFile(file);
        if (error) {
          errors.push(`${file.name}: ${error}`);
          continue;
        }
        try {
          await saveMaterialFile(file);
        } catch {
          errors.push(`${file.name}: 저장하지 못했어요. 시크릿 모드 등 저장소를 쓸 수 없는 환경인지 확인해주세요.`);
        }
      }
      await refresh();
      return errors;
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

  const selectedMaterial = materials.find((m) => m.id === selectedId) ?? null;

  return { materials, loading, selectedId, selectedMaterial, upload, remove, rename, toggleSelect };
}
