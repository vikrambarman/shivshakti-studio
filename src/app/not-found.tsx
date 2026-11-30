import { auth } from "@/lib/auth";
import Link from "next/link";
import { GradientWrapper } from "@/components/shared/gradient-wrapper";
import { Button } from "@/components/ui/button";
import { Home, Search, LayoutDashboard } from "lucide-react";

export default async function NotFound() {
  const session = await auth();
  
  // Determine home link based on role
  let homeLink = "/";
  let homeLabel = "Go to Home";
  let homeIcon = Home;
  
  if (session?.user) {
    if (session.user.role === "CLIENT") {
      homeLink = "/overview";
      homeLabel = "Go to Portal";
      homeIcon = LayoutDashboard;
    } else {
      homeLink = "/dashboard";
      homeLabel = "Go to Dashboard";
      homeIcon = LayoutDashboard;
    }
  }

  const HomeIcon = homeIcon;

  return (
    <GradientWrapper variant="strong">
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="glass-card max-w-md rounded-2xl border-white/10 bg-white/5 p-8 text-center">
          <div className="mb-6 text-8xl font-bold gradient-text">404</div>
          <h1 className="mb-2 text-2xl font-bold text-white">Page Not Found</h1>
          <p className="mb-8 text-white/60">
            The page you're looking for doesn't exist or has been moved.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link href={homeLink}>
              <Button className="gradient-button w-full text-white sm:w-auto">
                <HomeIcon className="mr-2 h-4 w-4" /> {homeLabel}
              </Button>
            </Link>
            <Link href="/contact">
              <Button variant="outline" className="w-full border-white/20 text-white hover:bg-white/10 sm:w-auto">
                <Search className="mr-2 h-4 w-4" /> Contact Us
              </Button>
            </Link>
          </div>
          {!session?.user && (
            <p className="mt-6 text-xs text-white/40">
              Not logged in?{" "}
              <Link href="/login" className="text-white/60 underline hover:text-white">
                Sign in
              </Link>
            </p>
          )}
        </div>
      </div>
    </GradientWrapper>
  );
}