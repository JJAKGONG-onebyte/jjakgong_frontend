import { ReactComponent as ChevronDownIcon } from "../../../assets/icons/chevron-down.svg";

type RepeatPickerProps = {
  value: string;
  onChange: (value: string) => void;
  size?: "sm" | "lg";
};

const repeatOptions = ["없음", "매일", "매주", "매월"];

const sizeStyles = {
  sm: "h-[50px] border border-neutral-80 bg-primary-90 text-caption font-medium",
  lg: "h-[60px] border-2 border-neutral-70 bg-neutral-100 text-small focus:shadow-50",
};

function RepeatPicker({ value, onChange, size = "lg" }: RepeatPickerProps) {
  return (
    <div className="relative">
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full appearance-none rounded-[10px] px-5 pr-12 text-neutral-10
          outline-none transition-colors focus:border-primary-10 ${sizeStyles[size]}`}
      >
        {repeatOptions.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>

      <ChevronDownIcon className="pointer-events-none absolute right-5 top-1/2 h-[9px] w-[14px] -translate-y-1/2" />
    </div>
  );
}

export default RepeatPicker;