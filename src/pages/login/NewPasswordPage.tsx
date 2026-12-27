import { FormEvent, ReactNode, useEffect, useState } from "react";
import AuthLayout from "../../components/AuthLayout";
import FormField from "../../components/FormField";
import Input from "../../components/Input";
import Button from "../../components/Button";
import CheckIcon from "../../components/CheckIcon";
import { changePassword, MIN_PASSWORD_LENGTH, validateNewPassword, verifyResetToken } from "../../services/passwordResetService";
import { navigateTo } from "../../utils/navigation";

type Status = "checking" | "form" | "done" | "expired";

/** 완료 · 만료 화면의 동그란 아이콘 + 문구 */
function ResultMessage({ icon, title, description }: { icon: ReactNode; title: string; description?: string }) {
  return (
    <div className="mt-8 flex flex-col items-center text-center" role="status">
      {icon}
      <p className="mt-4 text-small text-neutral-10">{title}</p>
      {description && <p className="mt-1 text-caption text-neutral-60">{description}</p>}
    </div>
  );
}

/**
 * 메일의 재설정 링크로 들어오는 새 비밀번호 설정 화면 (/login/reset/new?token=...)
 * 링크 확인 → 새 비밀번호 입력 → 변경 완료 / 링크 만료
 */
function NewPasswordPage() {
  const [token] = useState(() => new URLSearchParams(window.location.search).get("token"));
  const [status, setStatus] = useState<Status>("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<{ password?: string; confirm?: string; submit?: string }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let cancelled = false;
    verifyResetToken(token).then((valid) => {
      if (!cancelled) setStatus(valid ? "form" : "expired");
    });
    return () => {
      cancelled = true;
    };
  }, [token]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || !token) return;

    const invalid = validateNewPassword(password, confirm);
    if (invalid) {
      setErrors(invalid);
      return;
    }

    setSubmitting(true);
    setErrors({});
    try {
      await changePassword(token, password);
      setStatus("done");
    } catch {
      setErrors({ submit: "비밀번호를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout>
      <h1 className="text-base font-bold text-neutral-10">비밀번호 재설정</h1>

      {status === "checking" && (
        <p className="mt-8 text-center text-small text-neutral-60" role="status">
          링크를 확인하는 중이에요...
        </p>
      )}

      {status === "form" && (
        <form className="mt-[33px] flex flex-col gap-5" onSubmit={handleSubmit} noValidate>
          <div>
            <FormField label="새 비밀번호">
              <Input
                type="password"
                value={password}
                onChange={(value) => {
                  setPassword(value);
                  setErrors((prev) => ({ ...prev, password: undefined, submit: undefined }));
                }}
                placeholder={`최소 ${MIN_PASSWORD_LENGTH}자 이상 입력`}
              />
            </FormField>
            {errors.password && <p role="alert" className="mt-2 text-caption text-ter-80">{errors.password}</p>}
          </div>

          <div>
            <FormField label="새 비밀번호 확인">
              <Input
                type="password"
                value={confirm}
                onChange={(value) => {
                  setConfirm(value);
                  setErrors((prev) => ({ ...prev, confirm: undefined, submit: undefined }));
                }}
                placeholder="한 번 더 입력"
              />
            </FormField>
            {errors.confirm && <p role="alert" className="mt-2 text-caption text-ter-80">{errors.confirm}</p>}
          </div>

          <Button type="submit" size="lg" fullWidth className="mt-[13px]" disabled={submitting}>
            {submitting ? "변경 중..." : "비밀번호 변경"}
          </Button>
          {errors.submit && <p role="alert" className="-mt-2 text-center text-caption text-ter-80">{errors.submit}</p>}
        </form>
      )}

      {status === "done" && (
        <>
          <ResultMessage
            icon={
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-ter-90 text-white">
                <CheckIcon className="h-8 w-8" />
              </span>
            }
            title="비밀번호가 변경됐어요."
          />
          <Button size="lg" fullWidth className="mt-7" onClick={() => navigateTo("/login")}>
            로그인하러 가기
          </Button>
        </>
      )}

      {status === "expired" && (
        <>
          <ResultMessage
            icon={
              <span
                className="flex h-14 w-14 items-center justify-center rounded-full bg-ter-80 text-[32px] font-bold leading-none text-white"
                aria-hidden="true"
              >
                !
              </span>
            }
            title="인증 링크가 만료됐어요."
            description="인증 메일을 다시 요청해 주세요."
          />
          <Button
            variant="outline"
            size="lg"
            fullWidth
            className="mt-7 !border-primary-10 !text-neutral-10"
            onClick={() => navigateTo("/login/reset")}
          >
            인증 메일 다시 받기
          </Button>
        </>
      )}
    </AuthLayout>
  );
}

export default NewPasswordPage;
