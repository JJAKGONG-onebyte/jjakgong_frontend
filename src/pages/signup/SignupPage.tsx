import { FormEvent, useState } from "react";
import AuthLayout from "../../components/AuthLayout";
import FormField from "../../components/FormField";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { useUserProfile } from "../../contexts/UserProfileContext";
import { navigateTo } from "../../utils/navigation";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MIN_PASSWORD_LENGTH = 8;
const MAX_NICKNAME_LENGTH = 10;

function getEmailError(email: string) {
  if (email.trim() === "") return "이메일을 입력해주세요.";
  if (!EMAIL_PATTERN.test(email.trim())) return "이메일 형식이 올바르지 않아요.";
  return undefined;
}

function getPasswordError(password: string) {
  if (password === "") return "비밀번호를 입력해주세요.";
  if (password.length < MIN_PASSWORD_LENGTH) return `비밀번호는 ${MIN_PASSWORD_LENGTH}자 이상 입력해주세요.`;
  return undefined;
}

function getNicknameError(nickname: string) {
  if (nickname.trim() === "") return "닉네임을 입력해주세요.";
  if (nickname.trim().length > MAX_NICKNAME_LENGTH) return `닉네임은 ${MAX_NICKNAME_LENGTH}자 이하로 입력해주세요.`;
  return undefined;
}

function SignupPage() {
  const { updateNickname } = useUserProfile();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const emailError = getEmailError(email);
  const passwordError = getPasswordError(password);
  const nicknameError = getNicknameError(nickname);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (emailError || passwordError || nicknameError) return;

    updateNickname(nickname.trim());
    navigateTo("/signup/character");
  };

  return (
    <AuthLayout>
      <h1 className="text-base font-bold text-neutral-10">회원가입</h1>
      <p className="mt-0.5 text-small text-primary-10">이메일로 시작해보세요.</p>

      <form noValidate className="mt-[33px] flex flex-col gap-5" onSubmit={handleSubmit}>
        <FormField label="이메일로 시작하기" error={submitted ? emailError : undefined}>
          <Input type="email" value={email} onChange={setEmail} placeholder="example@email.com" />
        </FormField>

        <FormField label="비밀번호" error={submitted ? passwordError : undefined}>
          <Input type="password" value={password} onChange={setPassword} placeholder="최소 8자 이상 입력" />
        </FormField>

        <FormField label="닉네임" error={submitted ? nicknameError : undefined}>
          <Input value={nickname} onChange={setNickname} placeholder="닉네임" />
        </FormField>

        <Button type="submit" size="lg" fullWidth className="mt-[13px]">
          가입하기
        </Button>
      </form>

      <p className="mt-2.5 text-small text-neutral-60">
        이미 계정이 있나요?{" "}
        <button type="button" onClick={() => navigateTo("/login")} className="text-primary-10">
          로그인
        </button>
      </p>
    </AuthLayout>
  );
}

export default SignupPage;