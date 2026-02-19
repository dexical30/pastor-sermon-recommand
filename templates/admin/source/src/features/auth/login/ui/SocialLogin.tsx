import { Button } from "@/components/ui/button";

export interface SocialLoginProps {
  onGoogleLogin?: () => void;
  onGitHubLogin?: () => void;
  disabled?: boolean;
}

export function SocialLogin({
  onGoogleLogin,
  onGitHubLogin,
  disabled = false,
}: SocialLoginProps) {
  const hasProvider = Boolean(onGoogleLogin ?? onGitHubLogin);

  if (!hasProvider) {
    return (
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">
            소셜 로그인 (준비 중)
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t" />
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="bg-card px-2 text-muted-foreground">
            또는 소셜 로그인
          </span>
        </div>
      </div>
      <div className="grid gap-2">
        {onGoogleLogin && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={disabled}
            onClick={onGoogleLogin}
          >
            Google로 로그인
          </Button>
        )}
        {onGitHubLogin && (
          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={disabled}
            onClick={onGitHubLogin}
          >
            GitHub로 로그인
          </Button>
        )}
      </div>
    </div>
  );
}
