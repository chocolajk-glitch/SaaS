import { cn } from "@/lib/utils";

interface AvatarProps {
  fallback: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = {
  sm: "w-7 h-7 text-xs",
  md: "w-9 h-9 text-sm",
  lg: "w-12 h-12 text-base",
};

export function Avatar({ fallback, size = "md", className }: AvatarProps) {
  return (
    <div
      className={cn(
        "rounded-full bg-gradient-to-br from-brand-400 to-brand-600 flex items-center justify-center text-white font-semibold shrink-0",
        sizes[size],
        className
      )}
    >
      {fallback.slice(0, 2).toUpperCase()}
    </div>
  );
}
