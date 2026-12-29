import { ArrowRightIcon } from "@phosphor-icons/react/ssr";

import { cn } from "@/lib/utils";

const arrow = "col-start-1 row-start-1 size-full transition-transform duration-300 ease-[cubic-bezier(.3,.8,.3,1)] motion-reduce:transition-none";

/** Leaves on the right and comes back in from the left. The link around it needs the class `group`. */
export function ArrowRoll({ className }: { className?: string }) {
  return (
    <span aria-hidden="true" className={cn("inline-grid size-4 shrink-0 overflow-hidden", className)}>
      <ArrowRightIcon weight="bold" className={cn(arrow, "group-hover:translate-x-[115%] group-focus-visible:translate-x-[115%]")} />
      <ArrowRightIcon weight="bold" className={cn(arrow, "-translate-x-[115%] group-hover:translate-x-0 group-focus-visible:translate-x-0")} />
    </span>
  );
}
