import { useState } from "react";
import Switch from "../../../components/Switch";
import SegmentedToggle from "../../../components/SegmentedToggle";
import { STRICTNESS_OPTIONS, Strictness } from "../data/studySettings";
import SettingsCard from "./SettingsCard";
import { ReactComponent as FocusCamIcon } from "../../../assets/icons/ar-on-you.svg";

type WebcamTrackingCardProps = {
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  /** 캐릭터 이름 (짝이 / 꽁이) */
  characterName: string;
  strictness: Strictness;
  onStrictnessChange: (strictness: Strictness) => void;
};

function WebcamTrackingCard({
  enabled,
  onChange,
  characterName,
  strictness,
  onStrictnessChange,
}: WebcamTrackingCardProps) {
  const strictnessOption = STRICTNESS_OPTIONS.find((o) => o.value === strictness) ?? STRICTNESS_OPTIONS[1];
  const [error, setError] = useState<string | null>(null);
  const [requesting, setRequesting] = useState(false);

  const handleToggle = async () => {
    if (requesting) return;

    if (enabled) {
      onChange(false);
      setError(null);
      return;
    }

    // 켤 때 브라우저 카메라 권한을 먼저 확인 (확인만 하고 바로 끔)
    if (!navigator.mediaDevices?.getUserMedia) {
      setError("이 브라우저에서는 웹캠을 사용할 수 없어요.");
      return;
    }

    setRequesting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      stream.getTracks().forEach((track) => track.stop());
      setError(null);
      onChange(true);
    } catch {
      setError("카메라 권한이 거부되어 켤 수 없어요. 브라우저 설정에서 카메라 권한을 허용해 주세요.");
    } finally {
      setRequesting(false);
    }
  };

  return (
    <SettingsCard title="집중 트래킹 · 웹캠" icon={<FocusCamIcon className="w-[30px] h-[30px]" />}>
      <div className="mt-5 flex items-center justify-between gap-4">
        <span className="text-small font-normal text-neutral-10">웹캠 집중 트래킹 접근 권한</span>
        <Switch checked={enabled} onClick={handleToggle} ariaLabel="웹캠 집중 트래킹 접근 권한" />
      </div>

      {/* 캐릭터 단속 강도: 웹캠 트래킹을 켰을 때만 의미가 있어서 꺼지면 흐리게 */}
      <div className={`mt-6 border-t border-neutral-90 pt-6 transition-opacity ${enabled ? "" : "opacity-50"}`}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <span className="text-small font-normal text-neutral-10">{characterName} 단속 강도</span>
          <div className={enabled ? "" : "pointer-events-none"} aria-disabled={!enabled}>
            <SegmentedToggle
              size="lg"
              options={STRICTNESS_OPTIONS.map((o) => o.label)}
              value={strictnessOption.label}
              onChange={(label) => {
                const next = STRICTNESS_OPTIONS.find((o) => o.label === label);
                if (next) onStrictnessChange(next.value);
              }}
            />
          </div>
        </div>
        <p className="mt-3 text-caption text-neutral-60">
          {enabled ? strictnessOption.description : "웹캠 집중 트래킹을 켜면 설정할 수 있어요."}
        </p>
      </div>

      {error ? (
        <p role="alert" className="mt-7 text-small font-normal text-ter-80">
          {error}
        </p>
      ) : (
        <p className="mt-7 text-small font-normal text-primary-10">
          영상은 브라우저에서만 분석하며 서버로 전송 · 저장하지 않아요.
        </p>
      )}
    </SettingsCard>
  );
}

export default WebcamTrackingCard;
