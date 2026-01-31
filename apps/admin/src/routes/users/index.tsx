import { Button } from "@/components/ui/button";
import { usersListKey } from "@/features/users/react-query/keys";
import { usersListQueryOptions } from "@/features/users/react-query/query";
import { mockUsers, type User } from "@/shared/mock-data";
import type { BaseUserDto } from "@api/index";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { overlay } from "overlay-kit";
import { Suspense, useState } from "react";
import { toast } from "sonner";
import {
  CreateUserModalContent,
  type CreateUserFormValues,
} from "./-components/create-user-modal";
import {
  EditUserModal,
  type EditUserFormValues,
} from "./-components/edit-user-modal";
import { UserTable } from "./-components/user-table";

function UsersPage() {
  const queryClient = useQueryClient();
  useQuery(usersListQueryOptions);

  const [search, setSearch] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<BaseUserDto | null>(null);

  const handleCreate = (values: CreateUserFormValues) => {
    queryClient.setQueryData<User[]>(usersListKey, (prev) => {
      const list = prev ?? mockUsers;
      const newUser: User = {
        id: list.length + 1,
        username: values.username,
        nickname: values.nickname,
        createdAt: new Date().toISOString().split("T")[0]!,
      };
      return [...list, newUser];
    });
    toast.success("사용자가 생성되었습니다.");
  };

  const handleDelete = (id: number) => {
    queryClient.setQueryData<User[]>(usersListKey, (prev) => {
      const list = prev ?? mockUsers;
      return list.filter((u) => u.id !== id);
    });
    toast.success("사용자가 삭제되었습니다.");
  };

  const openEdit = (user: BaseUserDto) => {
    setEditTarget(user);
    setEditOpen(true);
  };

  const handleEdit = (values: EditUserFormValues) => {
    if (!editTarget) return;
    queryClient.setQueryData(
      usersListKey,
      (prev: { items: BaseUserDto[]; meta?: unknown } | undefined) => {
        if (!prev?.items) return prev;
        return {
          ...prev,
          items: prev.items.map((u) =>
            u.id === editTarget.id ? { ...u, nickname: values.nickname } : u
          ),
        };
      }
    );
    setEditOpen(false);
    setEditTarget(null);
    toast.success("사용자 정보가 수정되었습니다.");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">사용자 관리</h1>
          <p className="text-muted-foreground">등록된 사용자 목록</p>
        </div>
        <Button
          onClick={async () => {
            const result = await overlay.openAsync<
              CreateUserFormValues | undefined
            >(({ isOpen, close, unmount }) => (
              <CreateUserModalContent
                isOpen={isOpen}
                close={close}
                unmount={unmount}
              />
            ));
            if (result) {
              handleCreate(result);
            }
          }}
        >
          <Plus className="mr-2 h-4 w-4" />
          사용자 추가
        </Button>
      </div>

      <Suspense
        fallback={
          <div className="rounded-md border p-8 text-center text-muted-foreground">
            로딩 중...
          </div>
        }
      >
        <UserTable
          search={search}
          onSearchChange={setSearch}
          onEdit={openEdit}
          onDelete={handleDelete}
        />
      </Suspense>

      <EditUserModal
        open={editOpen}
        onOpenChange={setEditOpen}
        user={editTarget}
        onSubmit={handleEdit}
      />
    </div>
  );
}

export const Route = createFileRoute("/users/")({
  component: UsersPage,
});
