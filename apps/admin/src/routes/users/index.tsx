import { Button } from "@/components/ui/button";
import { usersListKey } from "@/features/users/react-query/keys";
import {
  createAdminUserMutationOptions,
  deleteAdminUserMutationOptions,
  updateAdminUserMutationOptions,
} from "@/features/users/react-query/mutation";
import { usersListQueryOptions } from "@/features/users/react-query/query";
import type { UserResponseDto } from "@packages/api";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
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

  const { mutateAsync: createUser } = useMutation(
    createAdminUserMutationOptions
  );
  const { mutateAsync: updateUser } = useMutation(
    updateAdminUserMutationOptions
  );
  const { mutateAsync: deleteUser } = useMutation(
    deleteAdminUserMutationOptions
  );

  const [search, setSearch] = useState("");
  const [editOpen, setEditOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<UserResponseDto | null>(null);

  const handleCreate = async (values: CreateUserFormValues) => {
    try {
      await createUser({
        username: values.username,
        password: values.password,
        nickname: values.nickname,
      });
      queryClient.invalidateQueries({ queryKey: usersListKey });
      toast.success("사용자가 생성되었습니다.");
    } catch {
      toast.error("사용자 생성에 실패했습니다.");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteUser(id);
      queryClient.invalidateQueries({ queryKey: usersListKey });
      toast.success("사용자가 삭제되었습니다.");
    } catch {
      toast.error("사용자 삭제에 실패했습니다.");
    }
  };

  const openEdit = (user: UserResponseDto) => {
    setEditTarget(user);
    setEditOpen(true);
  };

  const handleEdit = async (values: EditUserFormValues) => {
    if (!editTarget) return;
    try {
      await updateUser({ id: editTarget.id, nickname: values.nickname });
      queryClient.invalidateQueries({ queryKey: usersListKey });
      toast.success("사용자 정보가 수정되었습니다.");
    } catch {
      toast.error("사용자 수정에 실패했습니다.");
    }
    setEditOpen(false);
    setEditTarget(null);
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
              await handleCreate(result);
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
