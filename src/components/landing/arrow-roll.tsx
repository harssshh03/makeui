import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { cn } from "@/lib/utils";

const arrow = "col-start-1 row-start-1 size-full transition-transform duration-300 ease-[cubic-bezier(.3,.8,.3,1)] motion-reduce:transition-none";

/** Leaves on one side and comes back in from the other. The link around it needs the class `group`. */
export function ArrowRoll({ to = "right", className }: { to?: "right" | "down" | "up" | "out"; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-grid size-4 shrink-0 overflow-hidden", to === "down" && "rotate-90", to === "up" && "-rotate-90", to === "out" && "-rotate-45", className)}>
      <ArrowRightIcon weight="bold" className={cn(arrow, "group-hover:translate-x-[115%] group-focus-visible:translate-x-[115%]")} />
      <ArrowRightIcon weight="bold" className={cn(arrow, "-translate-x-[115%] group-hover:translate-x-0 group-focus-visible:translate-x-0")} />
    </span>
  );
}
