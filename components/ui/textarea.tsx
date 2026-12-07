import * as React from "react";
import { cn } from "@/lib/cn";
import { fieldClasses } from "@/components/ui/input";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        fieldClasses,
        "field-sizing-content min-h-28 py-3",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
