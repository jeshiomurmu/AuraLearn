import * as React from "react"
import { cn } from "@/lib/utils"

export const Skeleton = ({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn("flex-1 animate-pulse rounded-md bg-slate-200 dark:bg-slate-800", className)}
    {...props}
  />
)
Skeleton.displayName = "Skeleton"
