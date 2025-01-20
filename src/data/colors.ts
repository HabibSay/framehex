export interface ColorData {
  name: string;
  hex: string;
  category: string;
}

export const colors: ColorData[] = [
  // Neutral Colors
  { name: "Neutral Gray", hex: "#8E9196", category: "neutral" },
  { name: "Dark Purple", hex: "#1A1F2C", category: "neutral" },
  
  // Primary Colors
  { name: "Primary Purple", hex: "#9b87f5", category: "primary" },
  { name: "Secondary Purple", hex: "#7E69AB", category: "primary" },
  { name: "Tertiary Purple", hex: "#6E59A5", category: "primary" },
  
  // Pastel Colors
  { name: "Soft Green", hex: "#F2FCE2", category: "pastel" },
  { name: "Soft Yellow", hex: "#FEF7CD", category: "pastel" },
  { name: "Soft Orange", hex: "#FEC6A1", category: "pastel" },
  { name: "Soft Purple", hex: "#E5DEFF", category: "pastel" },
  { name: "Soft Pink", hex: "#FFDEE2", category: "pastel" },
  { name: "Soft Peach", hex: "#FDE1D3", category: "pastel" },
  { name: "Soft Blue", hex: "#D3E4FD", category: "pastel" },
  
  // Vivid Colors
  { name: "Vivid Purple", hex: "#8B5CF6", category: "vivid" },
  { name: "Magenta Pink", hex: "#D946EF", category: "vivid" },
  { name: "Bright Orange", hex: "#F97316", category: "vivid" },
  { name: "Ocean Blue", hex: "#0EA5E9", category: "vivid" },
];