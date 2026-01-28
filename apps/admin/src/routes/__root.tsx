import { createRootRoute, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { AppHeader } from "@/components/app-header";
import { Toaster } from "@/components/ui/sonner";
import { useAuthStore } from "@/shared/auth-store";

function RootComponent() {
  const { isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const routerState = useRouterState();
  const isSignInPage = routerState.location.pathname === "/sign-in";

  useEffect(() => {
    if (!isAuthenticated && !isSignInPage) {
      navigate({ to: "/sign-in" });
    }
    if (isAuthenticated && isSignInPage) {
      navigate({ to: "/" });
    }
  }, [isAuthenticated, isSignInPage, navigate]);

  if (!isAuthenticated && !isSignInPage) {
    return null;
  }

  if (isSignInPage) {
    return (
      <>
        <Outlet />
        <Toaster />
        <TanStackRouterDevtools />
      </>
    );
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <SidebarInset>
        <AppHeader />
        <main className="flex-1 overflow-auto p-6">
          <Outlet />
        </main>
      </SidebarInset>
      <Toaster />
      <TanStackRouterDevtools />
    </SidebarProvider>
  );
}

export const Route = createRootRoute({
  component: RootComponent,
});
