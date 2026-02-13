import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

const createUserSchema = z.object({
  username: z.string().min(1, "아이디를 입력하세요"),
  nickname: z.string().min(1, "닉네임을 입력하세요"),
  password: z.string().min(1, "비밀번호를 입력하세요"),
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;

export interface CreateUserModalOverlayProps {
  isOpen: boolean;
  close: (value?: CreateUserFormValues) => void;
  unmount: () => void;
}

export function CreateUserModalContent({
  isOpen,
  close,
  unmount,
}: CreateUserModalOverlayProps) {
  const form = useForm<CreateUserFormValues>({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      username: "",
      nickname: "",
      password: "",
    },
  });

  const handleOpenChange = (next: boolean) => {
    if (!next) {
      close(undefined);
      unmount();
    }
  };

  const handleSubmit = form.handleSubmit((values) => {
    close(values);
    unmount();
  });

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>새 사용자 추가</DialogTitle>
          <DialogDescription>새로운 사용자 계정을 생성합니다.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="username"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>아이디</FormLabel>
                  <FormControl>
                    <Input placeholder="아이디 입력" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="nickname"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>닉네임</FormLabel>
                  <FormControl>
                    <Input placeholder="닉네임 입력" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>비밀번호</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="비밀번호 입력" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  close(undefined);
                  unmount();
                }}
              >
                취소
              </Button>
              <Button type="submit">생성</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
