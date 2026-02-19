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
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import type { PastorResponseDto } from "@packages/api/types.gen";

const createSermonSchema = z.object({
  title: z.string().min(1, "제목을 입력하세요"),
  description: z.string().min(1, "설명을 입력하세요"),
  youtubeUrl: z.string().url("유효한 유튜브 링크를 입력하세요"),
  pastorId: z.string().min(1, "목사님을 선택하세요"),
});

export type CreateSermonFormValues = z.infer<typeof createSermonSchema>;

export interface CreateSermonModalOverlayProps {
  isOpen: boolean;
  close: (value?: CreateSermonFormValues) => void;
  unmount: () => void;
  pastors: PastorResponseDto[];
}

export function CreateSermonModalContent({
  isOpen,
  close,
  unmount,
  pastors,
}: CreateSermonModalOverlayProps) {
  const form = useForm<CreateSermonFormValues>({
    resolver: zodResolver(createSermonSchema),
    defaultValues: {
      title: "",
      description: "",
      youtubeUrl: "",
      pastorId: "",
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
          <DialogTitle>새 설교 추가</DialogTitle>
          <DialogDescription>설교 정보를 입력해 등록합니다.</DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>제목</FormLabel>
                  <FormControl>
                    <Input placeholder="설교 제목 입력" {...field} />
                  </FormControl>
                  <FormMessage />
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
                    <Textarea
                      rows={4}
                      placeholder="설교 설명 입력"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="youtubeUrl"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>YouTube URL</FormLabel>
                  <FormControl>
                    <Input placeholder="https://www.youtube.com/..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="pastorId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>목사님</FormLabel>
                  <FormControl>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger>
                        <SelectValue placeholder="목사님 선택" />
                      </SelectTrigger>
                      <SelectContent>
                        {pastors.map((pastor) => (
                          <SelectItem key={pastor.id} value={String(pastor.id)}>
                            {pastor.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage />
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
              <Button type="submit">추가</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
