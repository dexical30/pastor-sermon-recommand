import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { meQueryOptions } from "@/features/users/react-query/query";
import { updateMyProfileMutationOptions } from "@/features/users/react-query/mutation";
import { useAuthStore } from "@/store/auth-store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";

function ProfilePage() {
  const { actions } = useAuthStore();
  const queryClient = useQueryClient();

  const { data: user } = useQuery(meQueryOptions);
  const { mutateAsync: updateProfile, isPending } = useMutation(
    updateMyProfileMutationOptions
  );

  const [nickname, setNickname] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  useEffect(() => {
    setNickname(user?.nickname ?? "");
  }, [user?.nickname]);

  const handleNicknameUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nickname.trim()) {
      toast.error("닉네임을 입력하세요.");
      return;
    }

    try {
      await updateProfile({ nickname });
      queryClient.invalidateQueries({ queryKey: ["me"] });
      toast.success("닉네임이 변경되었습니다.");
    } catch {
      toast.error("닉네임 변경에 실패했습니다.");
    }
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("새 비밀번호가 일치하지 않습니다.");
      return;
    }
    toast.error("비밀번호 변경 API가 아직 준비되지 않았습니다.");
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">프로필</h1>
        <p className="text-muted-foreground">계정 정보를 관리합니다</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>계정 정보</CardTitle>
          <CardDescription>기본 계정 정보입니다</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">닉네임</p>
            <p className="font-medium">{user?.nickname ?? "-"}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>닉네임 변경</CardTitle>
          <CardDescription>표시될 닉네임을 변경합니다</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleNicknameUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="nickname">닉네임</Label>
              <Input
                id="nickname"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                className="max-w-sm"
                disabled={isPending}
              />
            </div>
            <Button type="submit" disabled={isPending}>
              {isPending ? "저장 중..." : "저장"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>비밀번호 변경</CardTitle>
          <CardDescription>비밀번호를 변경합니다</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handlePasswordUpdate} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">현재 비밀번호</Label>
              <Input
                id="current-password"
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">새 비밀번호</Label>
              <Input
                id="new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">새 비밀번호 확인</Label>
              <Input
                id="confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <Button type="submit">비밀번호 변경</Button>
          </form>
        </CardContent>
      </Card>

      <Separator />

      <Button variant="destructive" onClick={actions.logout}>
        로그아웃
      </Button>
    </div>
  );
}

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});
