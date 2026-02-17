export const lightTheme = {
  colors: {
    primary: "#000000",
    secondary: "#FFFFFF",
    background: "#FFFFFF",
    dimmed: "#F5F5F5",
    text: "#000000",
    error: "#FF0000",
    warning: "#FFA500",
    success: "#00FF00",
    info: "#0000FF",
  },
  size: {
    sm: 16,
    md: 24,
    lg: 32,
  },
  text: {
    h1: {
      fontFamily: "Pretendard-Bold",
      fontSize: 30,
      fontWeight: "700",
      lineHeight: 36,
    },
    h2: {
      fontFamily: "Pretendard-Bold",
      fontSize: 24,
      fontWeight: "700",
      lineHeight: 32,
    },
    h3: {
      fontFamily: "Pretendard-Bold",
      fontSize: 20,
      fontWeight: "700",
      lineHeight: 28,
    },
    h4: {
      fontFamily: "Pretendard-Bold",
      fontSize: 18,
      fontWeight: "700",
      lineHeight: 24,
    },
    body: {
      fontFamily: "Pretendard-Regular",
      fontSize: 16,
      fontWeight: "400",
      lineHeight: 24,
    },
    caption: {
      fontFamily: "Pretendard-Regular",
      fontSize: 14,
      fontWeight: "400",
      lineHeight: 20,
    },
    /** 제목용 (스크린 타이틀 등) */
    title: {
      fontFamily: "Pretendard-Bold",
      fontSize: 20,
      fontWeight: "700",
      lineHeight: 28,
    },
    fontFamily: {
      default: "Pretendard-Regular",
      verse: "NanumNaMuJeongWeon",
    },
  },
  gap: (v: number) => v * 4,
} as const;
