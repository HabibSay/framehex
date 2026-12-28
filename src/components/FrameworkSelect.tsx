import { frameworks } from "@/data/colors";

interface FrameworkSelectProps {
  label: string;
  value: string;
  onChange: (id: string) => void;
}

const FrameworkSelect = ({ label, value, onChange }: FrameworkSelectProps) => (
  <select
    aria-label={label}
    value={value}
    onChange={(event) => onChange(event.target.value)}
    className="min-h-11 rounded-md bg-field px-3 text-base font-semibold"
  >
    {frameworks.map(({ id, name }) => (
      <option key={id} value={id} translate={id === "all" ? "yes" : "no"}>
        {id === "all" ? `All ${frameworks.length - 1} frameworks` : name}
      </option>
    ))}
  </select>
);

export default FrameworkSelect;
