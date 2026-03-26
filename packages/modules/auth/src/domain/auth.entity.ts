export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
}

export interface AuthCredentials {
  email: string;
  password: string;
}
