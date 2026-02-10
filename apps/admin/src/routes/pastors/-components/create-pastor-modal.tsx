import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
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

const createPastorSchema = z.object({
  name: z.string().min(1, "이름을 입력하세요"),
  thumbnail: z.string().min(1, "썸네일 URL을 입력하세요"),
  description: z.string().min(1, "설명을 입력하세요"),
});

export type CreatePastorFormValues = z.infer<typeof createPastorSchema>;

export interface CreatePastorModalOverlayProps {
  isOpen: boolean;
  close: (value?: CreatePastorFormValues) => void;
  unmount: () => void;
}

export function CreatePastorModalContent({
  isOpen,
  close,
  unmount,
}: CreatePastorModalOverlayProps) {
  const form = useForm<CreatePastorFormValues>({
    resolver: zodResolver(createPastorSchema),
    defaultValues: {
      name: "",
      thumbnail: "",
      description: "",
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
          <DialogTitle>새 목사님 추가</DialogTitle>
          <DialogDescription>새로운 목사님 정보를 생성합니다.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>이름</FormLabel>
                  <FormControl>
                    <Input placeholder="목사님 이름 입력" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="thumbnail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>썸네일 URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://..." {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>설명</FormLabel>
                  <FormControl>
                    <Input placeholder="설명 입력" {...field} />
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
