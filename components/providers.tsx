"use client";

import { Toaster } from "sonner";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster
        position="top-right"
        richColors
        toastOptions={{
          style: { background: "#2a2055", borderColor: "rgba(255,255,255,.12)", color: "#f2ede3" },
        }}
      />
    </>
  );
}
