import { Button } from "@/components/ui/button";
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
import { pastorListQueryOptions } from "@/features/pastor/react-query/query";
import { sermonsListKey } from "@/features/sermon/react-query/keys";
import {
  createAdminSermonMutationOptions,
  type AdminCreateSermonInput,
} from "@/features/sermon/react-query/mutation";
import {
  sermonsListQueryOptions,
  type SermonWithPastor,
} from "@/features/sermon/react-query/query";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { overlay } from "overlay-kit";
import { useCallback, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CreateSermonModalContent,
  type CreateSermonFormValues,
} from "./-components/create-sermon-modal";

function SermonsPage() {
  const searchParams = useSearch({ from: "/sermons/" });
  const initialPastorId = (searchParams as { pastorId?: number }).pastorId;
  const [search, setSearch] = useState("");
  const [pastorFilter, setPastorFilter] = useState<string>(
    initialPastorId ? String(initialPastorId) : "all"
  );

  const pastorId = pastorFilter === "all" ? undefined : Number(pastorFilter);
  const queryClient = useQueryClient();
  const { mutateAsync: createSermon } = useMutation(
    createAdminSermonMutationOptions
  );
  const { data: pastors } = useQuery(pastorListQueryOptions);
  const {
    data: sermonsList,
    isLoading,
    error,
  } = useQuery(sermonsListQueryOptions(pastorId));

  const pastorNameMap = useMemo(() => {
    const map = new Map<number, string>();
    if (pastors && 'items' in pastors) {
      pastors.items?.forEach((pastor: { id: number; name: string }) => {
        map.set(pastor.id, pastor.name);
      });
    }
    return map;
  }, [pastors]);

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

  const handleCreate = async (values: CreateSermonFormValues) => {
    const payload: AdminCreateSermonInput = {
      title: values.title,
      description: values.description,
      youtubeUrl: values.youtubeUrl,
      pastorId: Number(values.pastorId),
    };

    try {
      await createSermon(payload);
      queryClient.invalidateQueries({ queryKey: sermonsListKey });
      toast.success("설교가 추가되었습니다.");
    } catch {
      toast.error("설교 추가에 실패했습니다.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">설교 관리</h1>
          <p className="text-muted-foreground">전체 설교 목록</p>
        </div>
        <Button
          onClick={async () => {
            const result = await overlay.openAsync<
              CreateSermonFormValues | undefined
            >(({ isOpen, close, unmount }) => (
              <CreateSermonModalContent
                isOpen={isOpen}
                close={close}
                unmount={unmount}
                pastors={pastors && 'items' in pastors ? pastors.items : []}
              />
            ));

            if (result) {
              await handleCreate(result);
            }
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          설교 추가
        </Button>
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
            {pastors && 'items' in pastors && pastors.items?.map((p: { id: number; name: string }) => (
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
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                >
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
            {!isLoading &&
              !error &&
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
                <TableCell
                  colSpan={5}
                  className="text-center text-muted-foreground"
                >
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
