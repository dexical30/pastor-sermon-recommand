import { AppHeader } from "@/components/app-header";
import { AppSidebar } from "@/components/app-sidebar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { refreshOnce } from "@/shared/auth/refresh";
import { useAuthStore } from "@/application/store/auth-store";
import {
  createRootRoute,
  Outlet,
  useNavigate,
  useRouterState,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useEffect } from "react";

function RootComponent() {
  const { isAuthenticated, isReady } = useAuthStore();
  const navigate = useNavigate();
  const routerState = useRouterState();
  const isSignInPage = routerState.location.pathname === "/sign-in";

  useEffect(() => {
    refreshOnce();
  }, []);

  useEffect(() => {
    if (!isReady) return;
    if (!isAuthenticated && !isSignInPage) {
      navigate({ to: "/sign-in" });
    }
    if (isAuthenticated && isSignInPage) {
      navigate({ to: "/" });
    }
  }, [isReady, isAuthenticated, isSignInPage, navigate]);

  if (!isReady) {
    return null;
  }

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
