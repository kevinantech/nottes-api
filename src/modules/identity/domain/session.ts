// ============================================================================
// Constantes
// ============================================================================

/**
 * 30 días en milisegundos.
 */
export const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 30;

/**
 * 7 días en milisegundos.
 */
export const REFRESH_TOKEN_TTL_MS = 1000 * 60 * 60 * 24 * 7;

/**
 * Calcula la expiración del siguiente refresh token durante una rotación.
 * Garantiza que un token hijo nunca viva más allá de su sesión padre.
 */
export function calculateNextTokenExpiration(
  now: Date,
  sessionExpiresAt: Date,
): Date {
  return new Date(
    Math.min(now.getTime() + REFRESH_TOKEN_TTL_MS, sessionExpiresAt.getTime()),
  );
}

/**
 * Calcula el tiempo real restante del token (en ms) para pasarlo a la cookie.
 */
export function calculateCookieMaxAgeMs(
  now: Date,
  tokenExpiresAt: Date,
): number {
  return Math.max(0, tokenExpiresAt.getTime() - now.getTime());
}

// ============================================================================
// Modelos (TODO: Implementar a futuro)
// ============================================================================

/**
 * Representa una sesión lógica completa (un inicio de sesión en un navegador o dispositivo).
 * Agrupa todos los refresh tokens rotados nacidos de ese inicio de sesión.
 */
export interface Session {
  id: string;

  userId: string;

  expiresAt: Date;

  revokedAt: Date | null;

  createdAt: Date;
}

/**
 * Representa un refresh token individual de un solo uso dentro de una `Session`.
 * Al rotar no se borra el recurso, a su vez, se marca `usedAt` para poder detectar reúso.
 */
export interface RefreshToken {
  id: string;

  /** Permite localizar la sesión para validar `revokedAt` o revocarla ante reúso. */
  sessionId: string;

  tokenHash: string;

  expiresAt: Date;

  /**
   * Permite saber cuando el token fue canjeado por uno nuevo (rotación).
   * Garantiza un solo uso y permite revocar la sesión si alguien vuelve a enviarlo.
   */
  usedAt: Date | null;

  createdAt: Date;
}

// #region SessionIssuer --------------------------------------------------------------
export const SESSION_ISSUER_TOKEN = Symbol('ISessionUser');

export interface IssuedSession {
  token: string;
}

export interface ISessionIssuer {
  issue(userId: string): Promise<IssuedSession>;
}
// #endregion ---------------------------------------------------------------------------

// #region SessionVerifier --------------------------------------------------------------
export const SESSION_VERIFIER_TOKEN = Symbol('ISessionVerifier');

export interface VerifiedSession {
  userId: string;
}

export interface ISessionVerifier {
  /** Devuelve la sesión, o `null` si el token es inválido o expiró. */
  verify(token: string): Promise<VerifiedSession | null>;
}

// #endregion ---------------------------------------------------------------------------
