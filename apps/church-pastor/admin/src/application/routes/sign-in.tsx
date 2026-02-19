import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  IDPWLoginForm,
  SocialLogin,
  loginIDPWMutationOptions,
} from "@/features/auth/login";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Church } from "lucide-react";

function SignInPage() {
  const navigate = useNavigate();
  const { mutate: login, error, isPending } = useMutation(
    loginIDPWMutationOptions
  );

  const handleIdPwSubmit = (values: { username: string; password: string }) => {
    login(
      { username: values.username, password: values.password },
      {
        onSuccess: () => {
          navigate({ to: "/" });
        },
      }
    );
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary text-primary-foreground">
            <Church className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl">Church Pastor Admin</CardTitle>
          <CardDescription>관리자 계정으로 로그인하세요</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <IDPWLoginForm
            onSubmit={handleIdPwSubmit}
            error={error ?? null}
            isPending={isPending}
          />
          <SocialLogin />
          <div className="text-center">
            <Button variant="link" className="text-muted-foreground" asChild>
              <Link to="/">홈으로</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export const Route = createFileRoute("/sign-in")({
  component: SignInPage,
});
