"use client";

import { Popover as PopoverPrimitive } from "radix-ui";
import { Info } from "lucide-react";
import { useRef, useState } from "react";
import { cn } from "../lib/cn";

/**
 * A small "i" next to a label that explains it in plain words (RSOS-119). Opens on hover, on
 * keyboard focus and on tap; Escape or moving away closes it. The text never holds anything
 * needed to act: it only explains. The trigger is a 48px touch target with a visible focus ring.
 */
export function HelpTip({
  text,
  label,
  className,
}: {
  /** The explanation (1 or 2 short sentences). */
  text: string;
  /** Accessible name of the button, e.g. "About Fill rate". */
  label: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const hovering = useRef(false);
  return (
    <PopoverPrimitive.Root open={open} onOpenChange={setOpen}>
      <PopoverPrimitive.Trigger asChild>
        <button
          type="button"
          aria-label={label}
          className={cn(
            "-my-3 inline-grid min-h-touch min-w-touch shrink-0 place-items-center rounded-full align-middle text-muted-foreground hover:text-foreground focus-visible:text-foreground",
            className,
          )}
          onPointerEnter={(e) => {
            if (e.pointerType !== "mouse") return;
            hovering.current = true;
            setOpen(true);
          }}
          onPointerLeave={(e) => {
            if (e.pointerType !== "mouse") return;
            hovering.current = false;
            setOpen(false);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
        >
          <Info aria-hidden="true" className="size-4" />
        </button>
      </PopoverPrimitive.Trigger>
      <PopoverPrimitive.Portal>
        <PopoverPrimitive.Content
          side="top"
          sideOffset={4}
          role="tooltip"
          onOpenAutoFocus={(e) => e.preventDefault()}
          onCloseAutoFocus={(e) => e.preventDefault()}
          className="z-50 max-w-xs animate-fade-in rounded-lg bg-foreground px-3 py-2 text-sm font-normal normal-case tracking-normal text-background shadow-md motion-reduce:animate-none"
        >
          {text}
          <PopoverPrimitive.Arrow className="fill-foreground" />
        </PopoverPrimitive.Content>
      </PopoverPrimitive.Portal>
    </PopoverPrimitive.Root>
  );
}
