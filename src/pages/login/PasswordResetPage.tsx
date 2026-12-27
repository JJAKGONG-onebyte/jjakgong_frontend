import { FormEvent, useState } from "react";
import AuthLayout from "../../components/AuthLayout";
import FormField from "../../components/FormField";
import Input from "../../components/Input";
import Button from "../../components/Button";
import { isValidEmail, requestResetEmail } from "../../services/passwordResetService";

type Message = { type: "error" | "success"; text: string } | null;

function PasswordResetPage() {
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [message, setMessage] = useState<Message>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (sending) return;
    if (!isValidEmail(email)) {
      setMessage({ type: "error", text: "이메일 주소를 올바르게 입력해 주세요." });
      return;
    }
    setSending(true);
    setMessage(null);
    try {
      await requestResetEmail(email);
      setMessage({ type: "success", text: "재설정 링크를 보냈어요. 메일함을 확인해 주세요." });
    } catch {
      setMessage({ type: "error", text: "메일을 보내지 못했어요. 잠시 후 다시 시도해 주세요." });
    } finally {
      setSending(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-base font-bold text-neutral-10">비밀번호 재설정</h1>
      <p className="mt-0.5 text-small text-neutral-60">
        가입한 이메일 주소로 비밀번호 재설정 링크를 보내드려요.
      </p>

      <form className="mt-[33px] flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
        <FormField label="가입한 이메일">
          <Input
            type="email"
            value={email}
            onChange={(value) => {
              setEmail(value);
              setMessage(null);
            }}
            placeholder="example@email.com"
          />
        </FormField>

        <Button type="submit" size="lg" fullWidth className="mt-[13px]" disabled={sending}>
          {sending ? "보내는 중..." : "확인"}
        </Button>
        {message && (
          <p
            role={message.type === "error" ? "alert" : "status"}
            className={`-mt-2 text-center text-caption ${message.type === "error" ? "text-ter-80" : "text-primary-10"}`}
          >
            {message.text}
          </p>
        )}
      </form>
    </AuthLayout>
  );
}

export default PasswordResetPage;