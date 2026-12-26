import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { colors, getColorFamily } from "@/data/colors";

interface ShadeSelectProps {
  value: string;
  onChange: (value: string) => void;
  framework: string;
}

const ShadeSelect = ({ value, onChange, framework }: ShadeSelectProps) => {
  // Get unique shade categories for the selected framework
  const getUniqueShadeCategories = () => {
    const filteredColors = colors.filter(
      (color) => framework === "all" || color.framework === framework
    );
    
    const shadeCategories = filteredColors.map((color) => 
      getColorFamily(color.name)
    );
    
    return ["all", ...Array.from(new Set(shadeCategories))];
  };

  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-[200px]">
        <SelectValue placeholder="Select shade" />
      </SelectTrigger>
      <SelectContent>
        {getUniqueShadeCategories().map((category) => (
          <SelectItem key={category} value={category}>
            {category === "all" ? "All Shades" : category}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export default ShadeSelect;