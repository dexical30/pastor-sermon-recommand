import { createFileRoute } from "@tanstack/react-router";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

function SettingsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">설정</h1>
        <p className="text-muted-foreground">시스템 설정</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>설정</CardTitle>
          <CardDescription>아직 설정 항목이 없습니다.</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            추후 시스템 설정이 추가될 예정입니다.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export const Route = createFileRoute("/settings")({
  component: SettingsPage,
});
