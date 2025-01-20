export interface ColorData {
  name: string;
  hex: string;
  category: string;
  framework: string;
}

export const colors: ColorData[] = [
  // Shadcn UI Colors
  { name: "Slate", hex: "#64748b", category: "neutral", framework: "shadcn" },
  { name: "Stone", hex: "#78716c", category: "neutral", framework: "shadcn" },
  { name: "Red", hex: "#ef4444", category: "primary", framework: "shadcn" },
  { name: "Rose", hex: "#f43f5e", category: "primary", framework: "shadcn" },
  
  // Material UI Colors
  { name: "Primary Blue", hex: "#1976d2", category: "primary", framework: "material" },
  { name: "Secondary Purple", hex: "#9c27b0", category: "primary", framework: "material" },
  { name: "Error Red", hex: "#d32f2f", category: "feedback", framework: "material" },
  
  // Chakra UI Colors
  { name: "Teal 500", hex: "#319795", category: "primary", framework: "chakra" },
  { name: "Purple 500", hex: "#805ad5", category: "primary", framework: "chakra" },
  { name: "Pink 500", hex: "#d53f8c", category: "primary", framework: "chakra" },
  
  // Tailwind Colors
  { name: "Sky", hex: "#0ea5e9", category: "primary", framework: "tailwind" },
  { name: "Emerald", hex: "#10b981", category: "primary", framework: "tailwind" },
  { name: "Violet", hex: "#8b5cf6", category: "primary", framework: "tailwind" },
  
  // Radix Colors
  { name: "Blue 9", hex: "#1c7ed6", category: "primary", framework: "radix" },
  { name: "Green 9", hex: "#37b24d", category: "primary", framework: "radix" },
  { name: "Purple 9", hex: "#7048e8", category: "primary", framework: "radix" },
  
  // Neutral Colors
  { name: "Neutral Gray", hex: "#8E9196", category: "neutral", framework: "neutral" },
  { name: "Dark Purple", hex: "#1A1F2C", category: "neutral", framework: "neutral" },
  
  // Primary Colors
  { name: "Primary Purple", hex: "#9b87f5", category: "primary", framework: "primary" },
  { name: "Secondary Purple", hex: "#7E69AB", category: "primary", framework: "primary" },
  { name: "Tertiary Purple", hex: "#6E59A5", category: "primary", framework: "primary" },
  
  // Pastel Colors
  { name: "Soft Green", hex: "#F2FCE2", category: "pastel", framework: "pastel" },
  { name: "Soft Yellow", hex: "#FEF7CD", category: "pastel", framework: "pastel" },
  { name: "Soft Orange", hex: "#FEC6A1", category: "pastel", framework: "pastel" },
  { name: "Soft Purple", hex: "#E5DEFF", category: "pastel", framework: "pastel" },
  { name: "Soft Pink", hex: "#FFDEE2", category: "pastel", framework: "pastel" },
  { name: "Soft Peach", hex: "#FDE1D3", category: "pastel", framework: "pastel" },
  { name: "Soft Blue", hex: "#D3E4FD", category: "pastel", framework: "pastel" },
  
  // Vivid Colors
  { name: "Vivid Purple", hex: "#8B5CF6", category: "vivid", framework: "vivid" },
  { name: "Magenta Pink", hex: "#D946EF", category: "vivid", framework: "vivid" },
  { name: "Bright Orange", hex: "#F97316", category: "vivid", framework: "vivid" },
  { name: "Ocean Blue", hex: "#0EA5E9", category: "vivid", framework: "vivid" },
];

export const frameworks = [
  { id: "all", name: "All Frameworks" },
  { id: "shadcn", name: "shadcn/ui" },
  { id: "material", name: "Material UI" },
  { id: "chakra", name: "Chakra UI" },
  { id: "tailwind", name: "Tailwind CSS" },
  { id: "radix", name: "Radix UI" },
];
