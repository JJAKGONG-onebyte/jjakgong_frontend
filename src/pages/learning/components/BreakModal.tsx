import Modal from "../../../components/Modal";
import Button from "../../../components/Button";
import { useCharacter } from "../hooks/useCharacter";
import { formatMinSec } from "../../../utils/formatDuration";

type BreakModalProps = {
  open: boolean;
  breakSec: number; // 휴식 1회 길이
  remainingSec: number; // 남은 휴식 시간. 0이면 휴식 끝
  onResume: () => void;
};

// "휴식하기"를 누르면 뜨는 팝업. 떠 있는 동안 학습 타이머는 멈춰 있다.
// 휴식 시간이 끝나도 자동으로 다시 시작하지 않고, 사용자가 "다시 학습하기"를 눌러야 이어진다.
function BreakModal({ open, breakSec, remainingSec, onResume }: BreakModalProps) {
  const character = useCharacter();
  const finished = remainingSec <= 0;
  const progress = breakSec > 0 ? Math.min(100, ((breakSec - remainingSec) / breakSec) * 100) : 100;

  return (
    // 바깥 클릭·Esc 로 닫아도 학습을 다시 시작한다
    <Modal open={open} onClose={onResume} ariaLabel="휴식 중" className="max-w-[460px] px-5 pb-7 pt-7 sm:px-8">
      <h2 className="text-center text-base font-bold text-neutral-10">
        {finished ? "휴식 끝! 다시 시작해볼까?" : "잠깐 쉬어가요"}
      </h2>
      <p className="mt-[6px] text-center text-caption font-medium text-primary-10">
        {finished
          ? "충분히 쉬었다면 이어서 학습해요."
          : `휴식 시간 ${Math.round(breakSec / 60)}분 동안 학습 시간은 멈춰 있어요.`}
      </p>

      <div className="mx-auto mt-4 h-[169px] w-[153px] overflow-hidden">
        <img
          src={character.good.src}
          alt={character.name}
          className={`${character.good.className} drop-shadow-[0_0_10px_#FFC3EA]`}
        />
      </div>

      {/* 남은 휴식 시간 */}
      <div className="mt-4 rounded-[10px] bg-primary-90 px-[18px] py-4 shadow-50">
        <p className="text-center text-caption font-medium text-neutral-60">남은 휴식 시간</p>
        <p
          role="timer"
          aria-live="off"
          className={`mt-1 text-center text-base font-bold tabular-nums ${finished ? "text-primary-10" : "text-neutral-10"}`}
        >
          {formatMinSec(remainingSec)}
        </p>
        <div
          className="mt-3 h-2 overflow-hidden rounded-full bg-neutral-90"
          role="progressbar"
          aria-label="휴식 진행"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(progress)}
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary-10 to-sec-80 transition-[width] duration-1000 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      <Button onClick={onResume} fullWidth className="mt-7">
        {finished ? "다시 학습하기" : "휴식 끝내고 학습하기"}
      </Button>
    </Modal>
  );
}

export default BreakModal;
