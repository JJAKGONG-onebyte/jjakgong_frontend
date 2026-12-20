import { ReactNode } from "react";

type FormFieldProps = {
  label: string;
  error?: string;
  children: ReactNode;
};

function FormField({ label, error, children }: FormFieldProps) {
  return (
    <label className="flex flex-col gap-2.5">
      <span className="text-small font-bold text-neutral-60">{label}</span>
      {children}
      {error && (
        <span role="alert" className="text-caption font-medium text-ter-80">
          {error}
        </span>
      )}
    </label>
  );
}

export default FormField;