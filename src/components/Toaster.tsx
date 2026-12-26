import { useTheme } from "next-themes";
import { Toaster as Sonner } from "sonner";

const Toaster = () => {
  const { resolvedTheme } = useTheme();

  return (
    <Sonner
      position="top-center"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
      style={{ fontFamily: "inherit" }}
    />
  );
};

export default Toaster;
