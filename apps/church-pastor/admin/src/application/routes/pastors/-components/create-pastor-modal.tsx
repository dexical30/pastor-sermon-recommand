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
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";

const THUMBNAIL_SIZE = 300;

const getImageDimensions = (file: File) =>
  new Promise<{ width: number; height: number }>((resolve, reject) => {
    const image = new Image();
    const url = URL.createObjectURL(file);

    image.onload = () => {
      resolve({ width: image.width, height: image.height });
      URL.revokeObjectURL(url);
    };

    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Invalid image"));
    };

    image.src = url;
  });

const createPastorSchema = z.object({
  name: z.string().min(1, "이름을 입력하세요"),
  thumbnail: z
    .instanceof(File)
    .optional()
    .refine((file) => !file || file.type.startsWith("image/"), {
      message: "이미지 파일만 업로드 가능합니다.",
    })
    .refine(
      async (file) => {
        if (!file) {
          return true;
        }

        const { width, height } = await getImageDimensions(file).catch(() => ({
          width: 0,
          height: 0,
        }));

        return width === THUMBNAIL_SIZE && height === THUMBNAIL_SIZE;
      },
      {
        message: `썸네일 이미지는 ${THUMBNAIL_SIZE} x ${THUMBNAIL_SIZE} 사이즈여야 합니다.`,
      }
    ),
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
      thumbnail: undefined,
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
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="thumbnail"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>썸네일 (선택)</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept="image/*"
                      name={field.name}
                      onBlur={field.onBlur}
                      onChange={(event) =>
                        field.onChange(event.target.files?.[0])
                      }
                      ref={field.ref}
                    />
                  </FormControl>
                  <FormDescription>
                    300 x 300 이미지 파일만 업로드할 수 있습니다.
                  </FormDescription>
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
                    <Input placeholder="설명 입력" {...field} />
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
              <Button type="submit">생성</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
