import { apiFetch, ApiError, setSession } from '../../../shared/lib/api';
import type { AuthResult, AuthError, AuthUser } from '../types/auth.types';

interface BackendAuthResponse {
  token: string;
  tenant_id: string;
}

function toAuthResult(res: BackendAuthResponse, name: string, email: string): AuthResult {
  setSession(res.token, res.tenant_id);
  const user: AuthUser = { id: res.tenant_id, name, email };
  return { token: res.token, user };
}

function toAuthError(err: unknown): AuthError {
  if (err instanceof ApiError) {
    if (err.status === 401) {
      return { code: 'invalid_credentials', message: 'Correo o contraseña incorrectos.' };
    }
    if (err.status === 429) {
      return { code: 'rate_limited', message: 'Demasiados intentos. Intenta de nuevo en unos minutos.' };
    }
    return { code: 'network', message: err.message };
  }
  return { code: 'network', message: 'No se pudo conectar con el servidor.' };
}

export async function login(email: string, password: string): Promise<AuthResult> {
  try {
    const res = await apiFetch<BackendAuthResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    return toAuthResult(res, email.split('@')[0], email);
  } catch (err) {
    throw toAuthError(err);
  }
}

export async function register(name: string, email: string, password: string): Promise<AuthResult> {
  try {
    const res = await apiFetch<BackendAuthResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ nombre: name, email, password }),
    });
    return toAuthResult(res, name, email);
  } catch (err) {
    throw toAuthError(err);
  }
}

export function oauthStart(provider: 'google') {
  // Social login is not wired up to the backend yet.
  console.warn(`OAuth con ${provider} no está disponible todavía.`);
}

export function logout() {
  setSession(null, null);
}
