"use client";

import { useEffect, useRef, useState } from "react";

// Radix's DropdownMenuContent renders in a portal, so it isn't actually
// nested under the trigger in the DOM — a plain onMouseLeave on a wrapper
// div fires the instant the pointer crosses the (small) gap between trigger
// and content, closing the menu before you can reach it. Bridging that gap
// with a short close delay (cancelled if the pointer re-enters either
// element) is the standard fix for hover-driven portal-based menus.
export function useHoverDropdown(closeDelayMs = 150) {
  const [open, setOpen] = useState(false);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelClose = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };

  useEffect(() => cancelClose, []);

  return {
    open,
    onOpenChange: setOpen,
    onMouseEnter: () => {
      cancelClose();
      setOpen(true);
    },
    onMouseLeave: () => {
      cancelClose();
      timeoutRef.current = setTimeout(() => setOpen(false), closeDelayMs);
    },
  };
}
