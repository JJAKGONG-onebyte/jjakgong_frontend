import CheckIcon from "../../../components/CheckIcon";
import { CHARACTER_COLORS } from "../data/characterColors";

type ColorPaletteProps = {
  value: string;
  onChange: (colorId: string) => void;
};

/** 캐릭터 몸 색상 고르기 */
function ColorPalette({ value, onChange }: ColorPaletteProps) {
  return (
    <div role="radiogroup" aria-label="캐릭터 색상" className="flex flex-wrap justify-center gap-3">
      {CHARACTER_COLORS.map((color) => {
        const selected = color.id === value;
        return (
          <button
            key={color.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={color.label}
            title={color.label}
            onClick={() => onChange(color.id)}
            className={`flex h-10 w-10 items-center justify-center rounded-full transition-transform hover:scale-110 ${
              selected ? "ring-2 ring-primary-10 ring-offset-2 shadow-50" : "ring-1 ring-neutral-90"
            }`}
            style={{ backgroundColor: color.swatch }}
          >
            {selected && <CheckIcon className="h-5 w-5 text-white drop-shadow" />}
          </button>
        );
      })}
    </div>
  );
}

export default ColorPalette;
