import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { useCallback, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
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
import { useQuery } from "@tanstack/react-query";
import { pastorListQueryOptions } from "@/features/pastor/react-query/query";
import {
  sermonsListQueryOptions,
  type SermonWithPastor,
} from "@/features/sermon/react-query/query";

function SermonsPage() {
  const searchParams = useSearch({ from: "/sermons/" });
  const initialPastorId = (searchParams as { pastorId?: number }).pastorId;
  const [search, setSearch] = useState("");
  const [pastorFilter, setPastorFilter] = useState<string>(
    initialPastorId ? String(initialPastorId) : "all"
  );

  const pastorId = pastorFilter === "all" ? undefined : Number(pastorFilter);
  const { data: pastors } = useQuery(pastorListQueryOptions);
  const {
    data: sermonsList,
    isLoading,
    error,
  } = useQuery(sermonsListQueryOptions(pastorId));

  const pastorNameMap = useMemo(() => {
    const map = new Map<number, string>();
    pastors?.items?.forEach((pastor) => {
      map.set(pastor.id, pastor.name);
    });
    return map;
  }, [pastors?.items]);

  const resolvePastorName = useCallback(
    (sermon: SermonWithPastor) => {
      if (sermon.pastor?.name) return sermon.pastor.name;
      if (sermon.pastor?.id) return pastorNameMap.get(sermon.pastor.id) ?? "-";
      if (pastorId) return pastorNameMap.get(pastorId) ?? "-";
      return "-";
    },
    [pastorId, pastorNameMap]
  );

  const filteredSermons = useMemo(() => {
    const list = sermonsList?.items ?? [];
    if (!search.trim()) return list;
    const lowered = search.toLowerCase();
    return list.filter((sermon) => {
      const pastorName = resolvePastorName(sermon).toLowerCase();
      return (
        sermon.title.toLowerCase().includes(lowered) ||
        (sermon.description ?? "").toLowerCase().includes(lowered) ||
        pastorName.includes(lowered)
      );
    });
  }, [resolvePastorName, sermonsList?.items, search]);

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
            {pastors?.items?.map((p) => (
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
              <TableHead>설명</TableHead>
              <TableHead>YouTube URL</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  설교를 불러오는 중...
                </TableCell>
              </TableRow>
            )}
            {error && !isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-destructive">
                  설교 정보를 불러오지 못했습니다.
                </TableCell>
              </TableRow>
            )}
            {!isLoading && !error &&
              filteredSermons.map((sermon) => (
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
                  <TableCell>{resolvePastorName(sermon)}</TableCell>
                  <TableCell className="max-w-56 truncate text-xs text-muted-foreground">
                    {sermon.description ?? "-"}
                  </TableCell>
                  <TableCell className="max-w-48 truncate text-xs text-muted-foreground">
                    {sermon.youtubeUrl ?? "-"}
                  </TableCell>
                </TableRow>
              ))}
            {!isLoading && !error && filteredSermons.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  설교가 없습니다.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/sermons/")({
  component: SermonsPage,
  validateSearch: (search: Record<string, unknown>) => ({
    pastorId: search["pastorId"] ? Number(search["pastorId"]) : undefined,
  }),
});
