export const lightTheme = {
  colors: {
    primary: '#000000',
    secondary: '#FFFFFF',
    background: '#FFFFFF',
    dimmed: '#F5F5F5',
    text: '#000000',
    error: '#FF0000',
    warning: '#FFA500',
    success: '#00FF00',
    info: '#0000FF',
  },
  size: {
    sm: 16,
    md: 24,
    lg: 32,
  },
  text: {
    title: 24,
    subtitle: 18,
    body: 16,
    caption: 14,
  },
  gap: (v: number) => v * 8,
} as const



