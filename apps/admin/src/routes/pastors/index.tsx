import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { pastorListWithCountsKey } from "@/features/pastor/react-query/keys";
import { createAdminPastorMutationOptions } from "@/features/pastor/react-query/mutation";
import {
  pastorListWithCountsQueryOptions,
  type PastorWithSermonCount,
} from "@/features/pastor/react-query/query";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Plus, Search } from "lucide-react";
import { overlay } from "overlay-kit";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  CreatePastorModalContent,
  type CreatePastorFormValues,
} from "./-components/create-pastor-modal";

function PastorsPage() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { mutateAsync: createPastor } = useMutation(
    createAdminPastorMutationOptions
  );
  const { data, isLoading, error } = useQuery(
    pastorListWithCountsQueryOptions
  );

  const filteredPastors = useMemo(() => {
    const list: PastorWithSermonCount[] = data?.items ?? [];
    if (!search.trim()) return list;
    const lowered = search.toLowerCase();
    return list.filter(
      (pastor) =>
        pastor.name.toLowerCase().includes(lowered) ||
        (pastor.description ?? "").toLowerCase().includes(lowered)
    );
  }, [data?.items, search]);

  const handleCreate = async (values: CreatePastorFormValues) => {
    try {
      await createPastor(values);
      queryClient.invalidateQueries({ queryKey: pastorListWithCountsKey });
      toast.success("목사님이 생성되었습니다.");
    } catch {
      toast.error("목사님 생성에 실패했습니다.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">목사님 관리</h1>
          <p className="text-muted-foreground">등록된 목사님 목록</p>
        </div>
        <Button
          onClick={async () => {
            const result = await overlay.openAsync<
              CreatePastorFormValues | undefined
            >(({ isOpen, close, unmount }) => (
              <CreatePastorModalContent
                isOpen={isOpen}
                close={close}
                unmount={unmount}
              />
            ));

            if (result) {
              await handleCreate(result);
            }
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          목사님 추가
        </Button>
      </div>

      <div className="flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="목사님 검색..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="max-w-sm"
        />
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-16">ID</TableHead>
              <TableHead className="w-16"></TableHead>
              <TableHead>이름</TableHead>
              <TableHead>설명</TableHead>
              <TableHead className="w-24">설교 수</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  목사님 정보를 불러오는 중...
                </TableCell>
              </TableRow>
            )}
            {error && !isLoading && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-destructive">
                  목사님 정보를 불러오지 못했습니다.
                </TableCell>
              </TableRow>
            )}
            {!isLoading &&
              !error &&
              filteredPastors.map((pastor) => (
                <TableRow
                  key={pastor.id}
                  className="cursor-pointer"
                  onClick={() =>
                    navigate({ to: "/sermons", search: { pastorId: pastor.id } })
                  }
                >
                  <TableCell>{pastor.id}</TableCell>
                  <TableCell>
                    <Avatar className="h-8 w-8">
                      <AvatarFallback>{pastor.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                  </TableCell>
                  <TableCell className="font-medium">{pastor.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {pastor.description ?? "-"}
                  </TableCell>
                  <TableCell>{pastor.sermonCount}</TableCell>
                </TableRow>
              ))}
            {!isLoading && !error && filteredPastors.length === 0 && (
              <TableRow>
                <TableCell colSpan={5} className="text-center text-muted-foreground">
                  목사님이 없습니다.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/pastors/")({
  component: PastorsPage,
});
