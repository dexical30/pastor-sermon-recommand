export interface TokenPayload {
  sub: number;
  nickname: string;
  role?: string;
}

export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}

export interface TokenProviderPort {
  generateAccessToken(payload: TokenPayload): string;
  generateRefreshToken(payload: TokenPayload): string;
  generateTokenPair(payload: TokenPayload): TokenPair;
  verifyToken(token: string): TokenPayload;
}

export const TOKEN_PROVIDER_PORT = Symbol("TOKEN_PROVIDER_PORT");
