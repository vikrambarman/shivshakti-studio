import { Suspense } from "react";
import { Loader2 } from "lucide-react";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-zinc-950 text-white/70">
          <Loader2 className="h-6 w-6 animate-spin" />
        </div>
      }
    >
      {children}
    </Suspense>
  );
}
