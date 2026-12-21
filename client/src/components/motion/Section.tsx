import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface SectionProps {
  id?: string;
  children: ReactNode;
  className?: string;
  background?: "default" | "secondary" | "gradient";
  maxWidth?: "4xl" | "5xl" | "6xl" | "7xl";
  padding?: "sm" | "md" | "lg" | "xl";
}

export function Section({ 
  id, 
  children, 
  className, 
  background = "default", 
  maxWidth = "7xl", 
  padding = "lg" 
}: SectionProps) {
  const backgroundClasses = {
    // L0: white page. "secondary"/"gradient" use the one allowed subtle wash.
    default: "bg-transparent",
    secondary: "bg-[#f7f9fc]",
    gradient: "bg-[#f7f9fc]"
  };

  const maxWidthClasses = {
    "4xl": "max-w-4xl",
    "5xl": "max-w-5xl", 
    "6xl": "max-w-6xl",
    "7xl": "max-w-7xl"
  };

  // One vertical rhythm: 64px on mobile, capped at 96px from lg up.
  const paddingClasses = {
    sm: "py-16",
    md: "py-16 lg:py-20",
    lg: "py-16 lg:py-24",
    xl: "py-16 lg:py-24"
  };

  return (
    <section 
      id={id}
      className={cn(
        "relative",
        backgroundClasses[background],
        paddingClasses[padding],
        className
      )}
    >
      <div className={cn("mx-auto px-4 sm:px-6 lg:px-8", maxWidthClasses[maxWidth])}>
        {children}
      </div>
    </section>
  );
}

interface SectionHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  centered?: boolean;
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}

export function SectionHeader({ 
  eyebrow, 
  title, 
  subtitle, 
  centered = true, 
  className,
  titleClassName,
  subtitleClassName,
}: SectionHeaderProps) {
  return (
    <div className={cn(
      "mb-12 lg:mb-16",
      centered && "text-center max-w-4xl mx-auto",
      className
    )}>
      {eyebrow && (
        <span className="eyebrow">
          {eyebrow}
        </span>
      )}

      <div className="mb-6">
        <h2
          className={cn(
            "text-4xl md:text-5xl lg:text-6xl font-medium leading-tight text-[#1a2236] m-0 p-0",
            titleClassName
          )}
        >
          {title}
        </h2>
      </div>

      {subtitle && (
        <p className={cn("text-xl md:text-2xl text-[rgba(26,34,54,0.72)] leading-relaxed", subtitleClassName)}>
          {subtitle}
        </p>
      )}
    </div>
  );
}
