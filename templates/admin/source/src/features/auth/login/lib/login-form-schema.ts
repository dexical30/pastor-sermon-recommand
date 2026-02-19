import { z } from "zod";

export const loginIdPwSchema = z.object({
  username: z.string().min(1, "아이디를 입력하세요"),
  password: z.string().min(1, "비밀번호를 입력하세요"),
});

export type LoginIdPwFormValues = z.infer<typeof loginIdPwSchema>;
