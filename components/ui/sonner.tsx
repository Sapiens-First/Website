"use client";

import { Toaster as Sonner, type ToasterProps } from "sonner";

function Toaster(props: ToasterProps) {
  return (
    <Sonner
      theme="light"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "flex w-full items-center gap-3 border-2 border-ink bg-card px-4 py-3 font-body text-base font-bold text-card-foreground shadow-hard",
          description: "font-normal text-muted-foreground",
        },
      }}
      {...props}
    />
  );
}

export { Toaster };
