import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface ThemeSelectProps {
  value: string;
  onChange: (value: string) => void;
}

const ThemeSelect = ({ value, onChange }: ThemeSelectProps) => {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Select theme" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="light">Light Theme</SelectItem>
        <SelectItem value="dark">Dark Theme</SelectItem>
      </SelectContent>
    </Select>
  );
};

export default ThemeSelect;