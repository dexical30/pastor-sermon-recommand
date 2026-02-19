import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { useAuthStore } from "@/application/store/auth-store";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function DashboardPage() {
  const { isAuthenticated, token } = useAuthStore();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
        <p className="text-muted-foreground">
          인증 상태를 확인하는 기본 대시보드
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>인증 상태</CardTitle>
              <CardDescription>현재 로그인 상태</CardDescription>
            </div>
            <ShieldCheck className="h-5 w-5 text-muted-foreground" />
          </CardHeader>
          <CardContent className="space-y-3">
            <Badge variant={isAuthenticated ? "default" : "secondary"}>
              {isAuthenticated ? "Authenticated" : "Unauthenticated"}
            </Badge>
            <p className="text-sm text-muted-foreground">
              {token ? "Access token 이 로드되었습니다." : "Access token 이 없습니다."}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>템플릿 안내</CardTitle>
            <CardDescription>Auth 중심 기본 구성</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>이 템플릿은 로그인과 대시보드만 포함합니다.</p>
            <p>필요한 도메인 페이지는 프로젝트에서 직접 추가하세요.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/")({
  component: DashboardPage,
});
