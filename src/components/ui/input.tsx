import * as React from "react";
import { cn } from "@/lib/utils";

const Input = React.forwardRef<HTMLInputElement, React.ComponentProps<"input">>(
  ({ className, type, ...props }, ref) => {
    return (
      <input
        type={type}
        className={cn(
          "flex h-11 w-full rounded-xl border border-casa-ink/10 bg-white/70 px-4 py-2 text-sm text-casa-ink shadow-sm backdrop-blur placeholder:text-casa-ink/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-casa-leaf/40 disabled:cursor-not-allowed disabled:opacity-50",
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export { Input };
