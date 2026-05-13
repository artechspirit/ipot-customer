import { router } from "expo-router";
import { useEffect } from "react";

export default function Index() {
  // Auto-navigate to scanner on app launch
  useEffect(() => {
    const timer = setTimeout(() => {
      router.replace("/scan");
    }, 500);
    return () => clearTimeout(timer);
  }, []);

  return null; // Or show splash screen
}
