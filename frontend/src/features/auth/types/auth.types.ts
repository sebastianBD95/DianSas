export type AuthMode = 'login' | 'register';

export interface AuthUser {
  id: string;
  name: string;
  email: string;
}

export interface AuthResult {
  token: string;
  user: AuthUser;
}

export interface AuthError {
  code: 'invalid_credentials' | 'rate_limited' | 'network' | 'validation';
  message: string;
}
