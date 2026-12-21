import * as React from "react"
import { motion, Variants } from "framer-motion"
import { cn } from "@/lib/utils"

// L1 card surface (see the colour system at the top of index.css):
// opaque white, 1px navy-tinted border, 20px radius, soft navy shadow.
// Hover: lift 2px + stronger border + slightly stronger same-hue shadow. Nothing else.
const cardVariants: Variants = {
  rest: {
    y: 0,
    borderColor: "rgba(22, 55, 145, 0.10)",
    boxShadow: "0 1px 2px rgba(16, 24, 40, 0.04), 0 8px 24px rgba(22, 55, 145, 0.06)",
  },
  hover: {
    y: -2,
    borderColor: "rgba(22, 55, 145, 0.20)",
    boxShadow: "0 2px 4px rgba(16, 24, 40, 0.05), 0 14px 32px rgba(22, 55, 145, 0.10)",
  },
};


type MotionDivBaseProps = React.ComponentProps<typeof motion.div>
interface MotionDivProps extends Omit<MotionDivBaseProps, "children"> {
  children?: React.ReactNode;
  interactive?: boolean; // disable hover lift when false
}

const Card = React.forwardRef<
  React.ElementRef<typeof motion.div>,
  MotionDivProps
>(({ className, children, interactive = true, ...props }, ref) => (
  <motion.div
    ref={ref}
    className={cn(
      "group relative overflow-hidden rounded-[20px] border border-[rgba(22,55,145,0.10)] bg-white text-card-foreground shadow-card",
      className
    )}
    variants={interactive ? cardVariants : undefined}
    initial={interactive ? "rest" : undefined}
    animate={interactive ? "rest" : undefined}
    whileHover={interactive ? "hover" : undefined}
    transition={interactive ? { duration: 0.2, ease: [0.16, 1, 0.3, 1] } : undefined}
    {...props}
  >
    {children}
  </motion.div>
));
Card.displayName = "Card"

const CardHeader = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex flex-col space-y-1.5 p-6", className)}
    {...props}
  />
));
CardHeader.displayName = "CardHeader"

const CardTitle = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn(
      "text-2xl font-semibold leading-none tracking-tight",
      className
    )}
    {...props}
  />
))
CardTitle.displayName = "CardTitle"

const CardDescription = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("text-sm text-muted-foreground", className)}
    {...props}
  />
));
CardDescription.displayName = "CardDescription"

const CardContent = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div ref={ref} className={cn("p-6 pt-0", className)} {...props} />
))
CardContent.displayName = "CardContent"

const CardFooter = React.forwardRef<
  HTMLDivElement,
  React.HTMLAttributes<HTMLDivElement>
>(({ className, ...props }, ref) => (
  <div
    ref={ref}
    className={cn("flex items-center p-6 pt-0", className)}
    {...props}
  />
))
CardFooter.displayName = "CardFooter"
export {
  Card,
  CardHeader,
  CardFooter,
  CardTitle,
  CardDescription,
  CardContent,
}
