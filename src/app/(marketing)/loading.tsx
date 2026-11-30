import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { Sparkles } from "lucide-react";

export default function MarketingLoading() {
  return (
    <GradientWrapper variant="strong">
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="relative">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl gradient-button glow-purple">
              <Sparkles className="h-8 w-8 text-white animate-pulse" />
            </div>
            <div className="absolute inset-0 rounded-2xl gradient-button animate-ping opacity-20" />
          </div>
          <div className="flex flex-col items-center gap-2">
            <p className="text-sm font-medium text-white">Loading</p>
            <div className="flex gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-indigo-400 animate-bounce [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-purple-400 animate-bounce [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 rounded-full bg-pink-400 animate-bounce" />
            </div>
          </div>
        </div>
      </div>
    </GradientWrapper>
  );
}