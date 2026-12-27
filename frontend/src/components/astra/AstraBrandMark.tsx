import React from "react";
import { cn } from "../../utils/cn";

export function AstraBrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-7 w-7 shrink-0 items-center justify-center gap-[2.5px] rotate-[30deg]",
        className
      )}
      aria-hidden="true"
    >
      <i className="block h-[17px] w-[5px] rounded-full border border-[#d4ff4f] -skew-x-[20deg]" />
      <i className="block h-[24px] w-[5px] rounded-full border border-[#d4ff4f] -skew-x-[20deg]" />
      <i className="block h-[17px] w-[5px] rounded-full border border-[#d4ff4f] -skew-x-[20deg]" />
    </span>
  );
}

export default AstraBrandMark;
