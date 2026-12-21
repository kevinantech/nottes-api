import {
  ISessionIssuer,
  ISessionVerifier,
  IssuedSession,
  VerifiedSession,
} from '../domain/session';
import jwt from 'jsonwebtoken';
import { SESSION_TTL_MS } from '../domain/session';
import { env } from '../../../config/env';
import { Injectable } from '../../../di';
import { z } from 'zod';

const ALGORITHM = 'HS256' as const;

const ClaimsSchema = z.object({ sub: z.string().min(1) });

@Injectable()
export class SessionService implements ISessionIssuer, ISessionVerifier {
  async issue(userId: string): Promise<IssuedSession> {
    /**
     * jsonwebtoken espera el valor en segundos.
     */
    const expiration = Math.floor(SESSION_TTL_MS / 1000);

    const token = await jwt.sign({}, env.JWT_SECRET, {
      algorithm: ALGORITHM,
      expiresIn: expiration,
      subject: userId,
    });

    return { token };
  }

  async verify(token: string): Promise<VerifiedSession | null> {
    try {
      const payload = jwt.verify(token, env.JWT_SECRET, {
        algorithms: [ALGORITHM],
      });
      const claims = ClaimsSchema.safeParse(payload);
      return claims.success ? { userId: claims.data.sub } : null;
    } catch (err: unknown) {
      /**
       * https://github.com/auth0/node-jsonwebtoken#errors--codes
       * jsonwebtoken lanza tres errores por token inválido, todos extienden JsonWebTokenError:
       *  - TokenExpiredError: el token expiró.
       *  - NotBeforeError: el token aún no está activo.
       *  - JsonWebTokenError: malformado, firma inválida o claims no coincidentes.
       */
      if (err instanceof jwt.JsonWebTokenError) return null;

      // Cualquier otro error es inesperado
      throw err;
    }
  }
}
