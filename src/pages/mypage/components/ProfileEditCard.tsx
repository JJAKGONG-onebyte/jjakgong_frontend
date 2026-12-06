import { FormEvent, useState } from "react";
import FormField from "../../../components/FormField";
import Input from "../../../components/Input";
import Button from "../../../components/Button";
import { useUserProfile } from "../../../contexts/UserProfileContext";
import { logout } from "../../../utils/navigation";

const MAX_NICKNAME_LENGTH = 10;
const MIN_PASSWORD_LENGTH = 8;

type Message = { type: "error" | "success"; text: string } | null;

function ProfileEditCard() {
  const { profile, updateNickname } = useUserProfile();
  const [nickname, setNickname] = useState(profile.nickname);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState<Message>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const trimmed = nickname.trim();
    const changingNickname = trimmed !== profile.nickname;
    const changingPassword = currentPassword !== "" || newPassword !== "";

    // 입력값 검사
    if (!trimmed) return setMessage({ type: "error", text: "닉네임을 입력해주세요." });
    if (trimmed.length > MAX_NICKNAME_LENGTH)
      return setMessage({ type: "error", text: `닉네임은 ${MAX_NICKNAME_LENGTH}자 이하로 입력해주세요.` });
    if (changingPassword) {
      if (!currentPassword) return setMessage({ type: "error", text: "현재 비밀번호를 입력해주세요." });
      if (newPassword.length < MIN_PASSWORD_LENGTH)
        return setMessage({ type: "error", text: `새 비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 입력해주세요.` });
      if (newPassword === currentPassword)
        return setMessage({ type: "error", text: "새 비밀번호가 현재 비밀번호와 같아요." });
    }
    if (!changingNickname && !changingPassword) return setMessage({ type: "error", text: "바뀐 내용이 없어요." });

    if (changingNickname) updateNickname(trimmed);
    // TODO(백엔드 연동): 비밀번호 변경 API 호출 (현재 비밀번호 확인은 서버에서)
    setCurrentPassword("");
    setNewPassword("");
    setNickname(trimmed);
    setMessage({ type: "success", text: "저장되었어요!" });
  };

  // 입력을 바꾸면 이전 안내 문구는 지우기
  const edit = (setter: (value: string) => void) => (value: string) => {
    setter(value);
    setMessage(null);
  };

  return (
    <section className="flex h-full flex-col rounded-[15px] bg-neutral-100 px-[38px] py-7 shadow-50">
      <form className="flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
        <FormField label="닉네임">
          <Input value={nickname} onChange={edit(setNickname)} placeholder="닉네임 입력" />
        </FormField>
        <FormField label="현재 비밀번호 (변경 시 재확인)">
          <Input
            type="password"
            value={currentPassword}
            onChange={edit(setCurrentPassword)}
            placeholder="현재 비밀번호 입력"
          />
        </FormField>
        <FormField label="새 비밀번호">
          <Input type="password" value={newPassword} onChange={edit(setNewPassword)} placeholder="새 비밀번호 입력" />
        </FormField>

        <div className="mt-2 flex flex-col gap-2">
          <Button type="submit" size="lg" fullWidth>
            저장하기
          </Button>
          <p
            role={message?.type === "error" ? "alert" : "status"}
            className={`min-h-[21px] text-center text-caption ${
              message?.type === "error" ? "text-ter-80" : "text-primary-10"
            }`}
          >
            {message?.text}
          </p>
        </div>
      </form>

      <Button
        size="lg"
        fullWidth
        className="mt-auto !bg-neutral-90 !font-normal !text-neutral-70"
        onClick={logout}
      >
        로그아웃
      </Button>
    </section>
  );
}

export default ProfileEditCard;
