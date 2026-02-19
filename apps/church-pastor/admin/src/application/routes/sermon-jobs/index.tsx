import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  sermonJobMutations,
  sermonJobQueries,
  sermonJobQueryKeys,
  type SermonJobResponseDto,
  type SermonJobStatus,
  type SermonJobStep,
} from "@/entities/sermon-job";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";

const statusLabel: Record<SermonJobStatus, string> = {
  WAITING: "대기",
  PROCESSING: "처리 중",
  COMPLETED: "완료",
  FAILED: "실패",
};

const stepLabel: Record<SermonJobStep, string> = {
  INIT: "초기화",
  DOWNLOADING: "다운로드",
  TRANSCRIBING: "전사",
  CHUNKING: "청크 생성",
  EMBEDDING: "임베딩",
  SUMMARY: "요약",
};

const statusVariant: Record<
  SermonJobStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  WAITING: "outline",
  PROCESSING: "secondary",
  COMPLETED: "default",
  FAILED: "destructive",
};

const formatDateTime = (value?: string) => {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return date.toLocaleString("ko-KR");
};

const formatErrorMessage = (value: unknown) => {
  if (!value) return "-";
  if (typeof value === "string") return value;
  try {
    return JSON.stringify(value);
  } catch {
    return String(value);
  }
};

function SermonJobsPage() {
  const queryClient = useQueryClient();
  const { data, isLoading, error } = useQuery(sermonJobQueries.list());
  const { mutateAsync: retryJob, isPending } = useMutation(
    sermonJobMutations.retry()
  );

  const handleRetry = async (job: SermonJobResponseDto) => {
    try {
      await retryJob(job.id);
      queryClient.invalidateQueries({ queryKey: sermonJobQueryKeys.list() });
      toast.success("작업을 다시 큐에 등록했습니다.");
    } catch {
      toast.error("작업 재등록에 실패했습니다.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">설교 작업 상태</h1>
        <p className="text-muted-foreground">설교 처리 파이프라인 진행상황</p>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">ID</TableHead>
              <TableHead>설교</TableHead>
              <TableHead>목사님</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>단계</TableHead>
              <TableHead>업데이트</TableHead>
              <TableHead>오류</TableHead>
              <TableHead className="w-24">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-muted-foreground"
                >
                  작업을 불러오는 중...
                </TableCell>
              </TableRow>
            )}
            {error && !isLoading && (
              <TableRow>
                <TableCell colSpan={8} className="text-center text-destructive">
                  작업 정보를 불러오지 못했습니다.
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !error && (data?.items ?? []).length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-muted-foreground"
                >
                  작업이 없습니다.
                </TableCell>
              </TableRow>
            )}
            {!isLoading &&
              !error &&
              (data?.items ?? []).map((job) => (
                <TableRow key={job.id}>
                  <TableCell>{job.id}</TableCell>
                  <TableCell>
                    {job.sermonId ? (
                      <Link
                        to="/sermons/$id"
                        params={{ id: String(job.sermonId) }}
                        className="font-medium text-primary hover:underline"
                      >
                        {job.sermonTitle ?? `설교 ${job.sermonId}`}
                      </Link>
                    ) : (
                      (job.sermonTitle ?? "-")
                    )}
                  </TableCell>
                  <TableCell>{job.pastorName ?? "-"}</TableCell>
                  <TableCell>
                    <Badge
                      variant={statusVariant[job.status as SermonJobStatus]}
                    >
                      {statusLabel[job.status as SermonJobStatus]}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {stepLabel[job.step as SermonJobStep]}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {formatDateTime(job.updatedAt)}
                  </TableCell>
                  <TableCell className="max-w-64 truncate text-xs text-destructive">
                    {formatErrorMessage(job.error)}
                  </TableCell>
                  <TableCell>
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={job.status !== "FAILED" || isPending}
                      onClick={() => handleRetry(job)}
                    >
                      재시도
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/sermon-jobs/")({
  component: SermonJobsPage,
});
