import { formatDistanceToNow, format as formatFns } from "date-fns";
import { ko } from "date-fns/locale";

export const format = (
  date: Date | string | number,
  type: "full" | "short" | "time"
) => {
  if (typeof date === "number") {
    date = new Date(date);
  }
  if (typeof date === "string") {
    date = new Date(date);
  }
  if (date instanceof Date) {
    date = date.getTime();
  }
  switch (type) {
    case "full":
      return formatFns(date, "yyyy년 M월 d일 HH:mm", { locale: ko });
    case "short":
      return formatFns(date, "yyyy-MM-dd", { locale: ko });
    case "time":
      return formatFns(date, "HH:mm", { locale: ko });
    default:
      return formatFns(date, "yyyy-MM-dd", { locale: ko });
  }
};

/**
 * ~ 초 전, ~ 분 전, ~ 시간 전, ~ 일 전, ~ 월 전, ~ 년 전 형식으로 변환
 * @param date - 포맷팅할 날짜
 */
export const beforeFormat = (date: Date) => {
  return formatDistanceToNow(date, { addSuffix: true, locale: ko });
};
