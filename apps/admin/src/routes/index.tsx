import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Church, FileText, Users } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockSermons, mockPastors } from "@/shared/mock-data";

const stats = [
  { title: "목사님", value: mockPastors.length, icon: Church, description: "등록된 목사님" },
  { title: "설교", value: mockSermons.length, icon: BookOpen, description: "전체 설교 수" },
  { title: "청크", value: 156, icon: FileText, description: "처리된 청크 수" },
  { title: "사용자", value: 8, icon: Users, description: "등록 사용자 수" },
];

function statusBadge(status: string) {
  switch (status) {
    case "completed":
      return <Badge variant="default">완료</Badge>;
    case "processing":
      return <Badge variant="secondary">처리중</Badge>;
    case "pending":
      return <Badge variant="outline">대기</Badge>;
    case "failed":
      return <Badge variant="destructive">실패</Badge>;
    default:
      return <Badge variant="outline">{status}</Badge>;
  }
}

function DashboardPage() {
  const recentSermons = mockSermons.slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">대시보드</h1>
        <p className="text-muted-foreground">Church Pastor Admin 현황</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.title}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{stat.title}</CardTitle>
              <stat.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stat.value}</div>
              <p className="text-xs text-muted-foreground">{stat.description}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>최근 설교</CardTitle>
            <CardDescription>최근 등록된 설교 목록</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>제목</TableHead>
                  <TableHead>목사님</TableHead>
                  <TableHead>상태</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentSermons.map((sermon) => (
                  <TableRow key={sermon.id}>
                    <TableCell className="font-medium">{sermon.title}</TableCell>
                    <TableCell>{sermon.pastorName}</TableCell>
                    <TableCell>{statusBadge(sermon.status)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI 처리 현황</CardTitle>
            <CardDescription>설교 처리 파이프라인 상태</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">처리 완료</span>
                <span className="text-sm font-bold text-green-600 dark:text-green-400">
                  {mockSermons.filter((s) => s.status === "completed").length}건
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">처리 중</span>
                <span className="text-sm font-bold text-yellow-600 dark:text-yellow-400">
                  {mockSermons.filter((s) => s.status === "processing").length}건
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">대기 중</span>
                <span className="text-sm font-bold text-muted-foreground">
                  {mockSermons.filter((s) => s.status === "pending").length}건
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">실패</span>
                <span className="text-sm font-bold text-red-600 dark:text-red-400">
                  {mockSermons.filter((s) => s.status === "failed").length}건
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/")({
  component: DashboardPage,
});
