import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const herocardVariants = cva(
  "group/herocard inline-flex shrink-0",
  {
    variants: {
      variant: {
        default: "",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

function HeroCard({
  className,
  variant = "default",
  ...props
}: React.ComponentProps<"div"> & VariantProps<typeof herocardVariants>) {
  return (
    <div
      data-slot="herocard"
      className={cn(herocardVariants({ variant, className }))}
      {...props}
    />
  )
}

export { HeroCard, herocardVariants }
