import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { mockSermons, mockPastors, type Sermon } from "@/shared/mock-data";
import { toast } from "sonner";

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

function SermonsPage() {
  const searchParams = useSearch({ from: "/sermons/" });
  const initialPastorId = (searchParams as { pastorId?: number }).pastorId;
  const [sermons, setSermons] = useState<Sermon[]>(mockSermons);
  const [search, setSearch] = useState("");
  const [pastorFilter, setPastorFilter] = useState<string>(
    initialPastorId ? String(initialPastorId) : "all",
  );
  const [deleteTarget, setDeleteTarget] = useState<Sermon | null>(null);

  const filteredSermons = sermons.filter((s) => {
    const matchesSearch =
      s.title.toLowerCase().includes(search.toLowerCase()) ||
      s.pastorName.toLowerCase().includes(search.toLowerCase());
    const matchesPastor = pastorFilter === "all" || s.pastorId === Number(pastorFilter);
    return matchesSearch && matchesPastor;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">설교 관리</h1>
        <p className="text-muted-foreground">전체 설교 목록</p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="설교 검색..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <Select value={pastorFilter} onValueChange={setPastorFilter}>
          <SelectTrigger className="w-48">
            <SelectValue placeholder="목사님 필터" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">전체 목사님</SelectItem>
            {mockPastors.map((p) => (
              <SelectItem key={p.id} value={String(p.id)}>
                {p.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">ID</TableHead>
              <TableHead>제목</TableHead>
              <TableHead>목사님</TableHead>
              <TableHead>YouTube URL</TableHead>
              <TableHead className="w-24">상태</TableHead>
              <TableHead className="w-28">등록일</TableHead>
              <TableHead className="w-20">작업</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredSermons.map((sermon) => (
              <TableRow key={sermon.id}>
                <TableCell>{sermon.id}</TableCell>
                <TableCell>
                  <Link
                    to="/sermons/$id"
                    params={{ id: String(sermon.id) }}
                    className="font-medium text-primary hover:underline"
                  >
                    {sermon.title}
                  </Link>
                </TableCell>
                <TableCell>{sermon.pastorName}</TableCell>
                <TableCell className="max-w-48 truncate text-xs text-muted-foreground">
                  {sermon.youtubeUrl}
                </TableCell>
                <TableCell>{statusBadge(sermon.status)}</TableCell>
                <TableCell>{sermon.createdAt}</TableCell>
                <TableCell>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setDeleteTarget(sermon)}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
            {filteredSermons.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="text-center text-muted-foreground">
                  설교가 없습니다.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!deleteTarget} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>설교 삭제</DialogTitle>
            <DialogDescription>
              "{deleteTarget?.title}" 설교를 삭제하시겠습니까? 이 작업은 되돌릴 수 없습니다.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteTarget(null)}>
              취소
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (deleteTarget) {
                  setSermons((prev) => prev.filter((s) => s.id !== deleteTarget.id));
                  toast.success(`"${deleteTarget.title}" 설교가 삭제되었습니다.`);
                  setDeleteTarget(null);
                }
              }}
            >
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export const Route = createFileRoute("/sermons/")({
  component: SermonsPage,
  validateSearch: (search: Record<string, unknown>) => ({
    pastorId: search["pastorId"] ? Number(search["pastorId"]) : undefined,
  }),
});
