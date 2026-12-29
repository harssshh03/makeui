import * as React from "react";
import { cn } from "@/lib/utils";

/** The page. Everything inside lines up on Container's edges. */
export function Frame({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex min-h-dvh w-full flex-col overflow-x-clip bg-ground", className)}>
      {children}
    </div>
  );
}

export function Container({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div className={cn("mx-auto w-full max-w-[80rem] px-4 sm:px-8", className)} {...props} />
  );
}
