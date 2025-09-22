import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useEffect } from "react";
import { initTheme } from "@/lib/theme-store";
import "@/styles/globals.css";
import { Toaster } from "@/components/ui/toaster";

const qc = new QueryClient();

export function Providers({ children }: { children: ReactNode }) {
  useEffect(() => { initTheme("light"); }, []);
  return (
    <QueryClientProvider client={qc}>
      {children}
      <Toaster />
    </QueryClientProvider>
  );
}
