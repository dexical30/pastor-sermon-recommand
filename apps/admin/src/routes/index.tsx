import { createFileRoute } from "@tanstack/react-router";
import { BookOpen, Church, FileText, Users } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useQuery, queryOptions } from "@tanstack/react-query";
import { pastorListWithCountsQueryOptions } from "@/features/pastor/react-query/query";
import {
  sermonsListQueryOptions,
  type ChunkListResponseDto,
} from "@/features/sermon/react-query/query";
import { usersListQueryOptions } from "@/features/users/react-query/query";
import { chatControllerGetChunks } from "@packages/api/sdk.gen";

const chunkSummaryQueryOptions = queryOptions({
  queryKey: ["chunks", "summary"],
  queryFn: async () => {
    const { data, error } = await chatControllerGetChunks({
      query: { limit: 1, offset: 0 },
    });
    if (error) {
      throw error;
    }
    return (data ?? { chunks: [], total: 0 }) as ChunkListResponseDto;
  },
});

function DashboardPage() {
  const { data: pastors } = useQuery(pastorListWithCountsQueryOptions);
  const { data: sermons } = useQuery(sermonsListQueryOptions());
  const { data: users } = useQuery(usersListQueryOptions);
  const { data: chunkSummary } = useQuery(chunkSummaryQueryOptions);

  const totalPastors = pastors?.items?.length ?? 0;
  const totalSermons = sermons?.items?.length ?? 0;
  const totalChunks = chunkSummary?.total ?? 0;
  const totalUsers = users?.meta?.total ?? users?.items?.length ?? 0;

  const stats = [
    {
      title: "목사님",
      value: totalPastors,
      icon: Church,
      description: "등록된 목사님",
    },
    {
      title: "설교",
      value: totalSermons,
      icon: BookOpen,
      description: "전체 설교 수",
    },
    {
      title: "청크",
      value: totalChunks,
      icon: FileText,
      description: "처리된 청크 수",
    },
    { title: "사용자", value: totalUsers, icon: Users, description: "등록 사용자 수" },
  ];

  const recentSermons = (sermons?.items ?? []).slice(0, 5);

  const averageChunks = totalSermons > 0 ? totalChunks / totalSermons : 0;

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
                  <TableHead>YouTube</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {recentSermons.map((sermon) => (
                  <TableRow key={sermon.id}>
                    <TableCell className="font-medium">{sermon.title}</TableCell>
                    <TableCell>{sermon.pastor?.name ?? "-"}</TableCell>
                    <TableCell className="max-w-32 truncate text-xs text-muted-foreground">
                      {sermon.youtubeUrl ?? "-"}
                    </TableCell>
                  </TableRow>
                ))}
                {recentSermons.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={3} className="text-center text-muted-foreground">
                      설교가 없습니다.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>청크 현황</CardTitle>
            <CardDescription>설교 처리 파이프라인 요약</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm">총 청크 수</span>
                <span className="text-sm font-bold">{totalChunks}건</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">설교당 평균 청크</span>
                <span className="text-sm font-bold text-muted-foreground">
                  {averageChunks.toFixed(1)}개
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm">목사님 수</span>
                <span className="text-sm font-bold text-muted-foreground">
                  {totalPastors}명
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
