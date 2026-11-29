// 학습 자료 파일 임시 보관소 (백엔드 업로드 API가 나오기 전까지 사용)
//
// 학습 시작 팝업에서 업로드한 파일을 브라우저 저장소(IndexedDB)에 넣어두고,
// 학습화면에서 자료 ID로 다시 꺼낸다. 주소 이동(페이지 새로고침)을 해도 파일이 남는다.
//
// TODO(백엔드 연동): 업로드 API가 나오면
//   - saveMaterialFile  → 업로드 API 호출 후 서버가 준 자료 ID 반환
//   - getMaterialFile   → 자료 파일 조회 API로 교체
//   - listMaterialFiles / deleteMaterialFile / renameMaterialFile → 자료 목록·삭제·이름 변경 API로 교체

const DB_NAME = "jjakgong";
const STORE_NAME = "materialFiles";
// 임시 저장이므로 오래된 파일은 지워서 브라우저 용량을 아낀다
export const MAX_STORED_FILES = 5;

type StoredMaterialFile = {
  id: string;
  file: File;
  savedAt: number;
  name?: string; // 이름 변경 시 바뀐 이름 (File 객체의 이름은 바꿀 수 없어서 따로 보관)
};

/** 목록에 보여줄 자료 정보 (파일 내용 제외) */
export type StoredMaterialInfo = {
  id: string;
  name: string;
  size: number; // 바이트
  type: string; // MIME 타입
  savedAt: number;
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(STORE_NAME, { keyPath: "id" });
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

function runRequest<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function withStore<T>(mode: IDBTransactionMode, work: (store: IDBObjectStore) => Promise<T>): Promise<T> {
  const db = await openDb();
  try {
    return await work(db.transaction(STORE_NAME, mode).objectStore(STORE_NAME));
  } finally {
    db.close();
  }
}

/** 파일을 저장하고 자료 ID를 돌려준다. */
export async function saveMaterialFile(file: File): Promise<string> {
  // 여러 파일을 한 번에 올려도 겹치지 않도록 무작위 꼬리표를 붙인다
  const id = `local-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  await withStore("readwrite", async (store) => {
    const item: StoredMaterialFile = { id, file, savedAt: Date.now() };
    await runRequest(store.put(item));

    // 가장 최근 MAX_STORED_FILES개만 남기기
    const all = await runRequest(store.getAll() as IDBRequest<StoredMaterialFile[]>);
    const old = all.sort((a, b) => b.savedAt - a.savedAt).slice(MAX_STORED_FILES);
    await Promise.all(old.map((item) => runRequest(store.delete(item.id))));
  });

  return id;
}

/** 자료 ID로 파일을 꺼낸다. 없으면 null (예: 목업 자료, 다른 브라우저, 저장소 삭제). */
export async function getMaterialFile(id: string): Promise<File | null> {
  try {
    const stored = await withStore("readonly", (store) =>
      runRequest(store.get(id) as IDBRequest<StoredMaterialFile | undefined>)
    );
    if (!stored) return null;
    // 이름을 바꾼 자료는 바뀐 이름으로 돌려준다
    return stored.name ? new File([stored.file], stored.name, { type: stored.file.type }) : stored.file;
  } catch {
    // 시크릿 모드 등 저장소를 쓸 수 없는 환경
    return null;
  }
}

/** 저장된 자료 목록을 최신순으로 돌려준다. 저장소를 쓸 수 없으면 빈 목록. */
export async function listMaterialFiles(): Promise<StoredMaterialInfo[]> {
  try {
    const all = await withStore("readonly", (store) =>
      runRequest(store.getAll() as IDBRequest<StoredMaterialFile[]>)
    );
    return all
      .map((item) => ({
        id: item.id,
        name: item.name ?? item.file.name,
        size: item.file.size,
        type: item.file.type,
        savedAt: item.savedAt,
      }))
      .sort((a, b) => b.savedAt - a.savedAt);
  } catch {
    return [];
  }
}

/** 자료를 삭제한다. */
export async function deleteMaterialFile(id: string): Promise<void> {
  await withStore("readwrite", (store) => runRequest(store.delete(id)));
}

/** 자료 이름을 바꾼다. */
export async function renameMaterialFile(id: string, name: string): Promise<void> {
  await withStore("readwrite", async (store) => {
    const stored = await runRequest(store.get(id) as IDBRequest<StoredMaterialFile | undefined>);
    if (!stored) throw new Error("자료를 찾을 수 없어요.");
    await runRequest(store.put({ ...stored, name }));
  });
}
