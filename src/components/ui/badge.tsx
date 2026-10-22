import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border-2 px-2.5 py-0.5 text-xs font-bold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
  {
    variants: {
      variant: {
        default: "border-ink bg-primary text-primary-foreground",
        secondary: "border-ink/20 bg-secondary text-secondary-foreground hover:bg-secondary/80",
        destructive: "border-ink bg-destructive text-destructive-foreground",
        outline: "border-ink text-foreground",
        asagi: "border-ink bg-asagi-block text-on-light",
        matcha: "border-ink bg-matcha-block text-on-light",
        yuzu: "border-ink bg-yuzu-block text-on-light",
        sakura: "border-ink bg-sakura-block text-on-light",
        kuri: "border-ink bg-kuri-block text-paper",
        ai: "border-ink bg-ai-block text-paper",
        fuji: "border-ink bg-fuji-block text-paper",
        ink: "border-ink bg-ink text-paper",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>, VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
