"use client";

import { Toaster } from "react-hot-toast";

export function ToasterProvider() {
  return (
    <Toaster
      position="top-center"
      containerClassName="!top-[env(safe-area-inset-top,0px)]"
      toastOptions={{
        duration: 4500,
        className:
          "!bg-slate-900 !text-slate-50 !text-sm !font-medium !shadow-lg !rounded-xl !px-4 !py-3 !max-w-[min(100vw-2rem,24rem)]",
        success: {
          duration: 4000,
          iconTheme: { primary: "#34d399", secondary: "#0f172a" },
        },
        error: {
          duration: 5500,
          iconTheme: { primary: "#f87171", secondary: "#0f172a" },
        },
      }}
    />
  );
}
