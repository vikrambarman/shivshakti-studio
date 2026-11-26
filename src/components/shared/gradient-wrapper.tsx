import { cn } from "@/lib/utils";

interface GradientWrapperProps {
  children: React.ReactNode;
  className?: string;
  variant?: "subtle" | "medium" | "strong";
}

export function GradientWrapper({
  children,
  className,
  variant = "subtle",
}: GradientWrapperProps) {
  const variants = {
    subtle: "opacity-30",
    medium: "opacity-50",
    strong: "opacity-70",
  };

  return (
    <div className={cn("relative min-h-screen overflow-hidden", className)}>
      {/* Background gradients */}
      <div className="pointer-events-none fixed inset-0 -z-10">
        <div
          className={cn(
            "absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full bg-purple-600 blur-[120px]",
            variants[variant]
          )}
        />
        <div
          className={cn(
            "absolute -bottom-40 -left-40 h-[500px] w-[500px] rounded-full bg-indigo-600 blur-[120px]",
            variants[variant]
          )}
        />
        <div
          className={cn(
            "absolute top-1/2 left-1/2 h-[400px] w-[400px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-pink-600 blur-[120px]",
            "opacity-20"
          )}
        />
      </div>
      {children}
    </div>
  );
}