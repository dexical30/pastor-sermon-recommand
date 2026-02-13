export type LoginFormValues = {
  username: string;
  password: string;
};

export const validateLoginForm = ({ username, password }: LoginFormValues) => {
  if (!username.trim() || !password.trim()) {
    throw new Error("아이디와 비밀번호를 모두 입력해주세요.");
  }
};
