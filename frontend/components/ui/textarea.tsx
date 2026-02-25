// components/ui/textarea.tsx
// Auto-expanding textarea — grows with content, caps at max-height.

import * as React from "react";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, onChange, ...props }, ref) => {
    const innerRef = React.useRef<HTMLTextAreaElement>(null);

    // Merge external ref with internal ref
    const setRef = React.useCallback(
      (node: HTMLTextAreaElement | null) => {
        (innerRef as React.MutableRefObject<HTMLTextAreaElement | null>).current =
          node;
        if (typeof ref === "function") ref(node);
        else if (ref) (ref as React.MutableRefObject<HTMLTextAreaElement | null>).current = node;
      },
      [ref]
    );

    const autoResize = () => {
      const el = innerRef.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
    };

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      autoResize();
      onChange?.(e);
    };

    // Resize when value is set programmatically (e.g. cleared after send)
    React.useLayoutEffect(() => {
      autoResize();
    });

    return (
      <textarea
        ref={setRef}
        rows={1}
        onChange={handleChange}
        className={cn(
          "w-full resize-none overflow-y-auto rounded-xl",
          "bg-transparent text-gray-100 placeholder:text-gray-500",
          "text-[15px] leading-relaxed",
          "focus:outline-none",
          "disabled:cursor-not-allowed disabled:opacity-50",
          "transition-[height] duration-100",
          className
        )}
        {...props}
      />
    );
  }
);

Textarea.displayName = "Textarea";

export { Textarea };
