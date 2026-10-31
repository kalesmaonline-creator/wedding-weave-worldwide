import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";

type Mode = "light" | "dark";
const KEY = "kalesma-theme";
const read = (): Mode => {
  try {
    const s = localStorage.getItem(KEY);
    if (s === "light" || s === "dark") return s;
  } catch { /* ignore */ }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
};

export function ThemeToggle({ className = "" }: { className?: string }) {
  const [mode, setMode] = useState<Mode>("light");
  useEffect(() => setMode(read()), []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", mode === "dark");
    try { localStorage.setItem(KEY, mode); } catch { /* ignore */ }
  }, [mode]);
  return (
    <Button variant="outline" size="icon" className={className}
      aria-label={mode === "dark" ? "Φωτεινή λειτουργία" : "Σκοτεινή λειτουργία"}
      onClick={() => setMode((m) => (m === "dark" ? "light" : "dark"))}>
      {mode === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}
export default ThemeToggle;
