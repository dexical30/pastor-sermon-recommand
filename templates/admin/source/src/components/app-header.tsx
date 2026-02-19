import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useAuthStore } from "@/application/store/auth-store";
import { LogOut } from "lucide-react";

export function AppHeader() {
  const { actions } = useAuthStore();

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger />
      <Separator orientation="vertical" className="mr-2 h-4" />
      <h1 className="text-sm font-medium text-muted-foreground">Dashboard</h1>
      <div className="flex-1" />
      <ThemeToggle />
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={actions.logout}
      >
        <LogOut className="mr-2 h-4 w-4" />
        로그아웃
      </Button>
    </header>
  );
}
