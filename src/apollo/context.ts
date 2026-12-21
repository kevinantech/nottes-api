import 'dotenv/config';
import { IncomingMessage } from 'node:http';
import { container } from '../di/container';
import {
  ISessionVerifier,
  SESSION_VERIFIER_TOKEN,
  VerifiedSession,
} from '../modules/identity/domain/session';

export type AuthSession = VerifiedSession;

export type Context = { session: AuthSession | null };

/** Tras pasar el middleware de autenticación la `session` está garantizada (no es null). */
export type AuthenticatedContext = Context & { session: AuthSession };

function extractBearerToken(headerAuthorization?: string): string | undefined {
  const [prefix, token] = headerAuthorization?.split(' ') ?? [];
  return prefix === 'Bearer' && token ? token : undefined;
}

/**
 * Arma el contexto que recibirán los resolvers: por ahora, la sesión (`null` si no hay un token válido).
 * Exigir sesión es trabajo de los middlewares.
 */
export async function createContext({
  req: request,
}: {
  req: IncomingMessage;
}): Promise<Context> {
  const token = extractBearerToken(request.headers.authorization);
  if (!token) return { session: null };

  const verifier = container.resolve<ISessionVerifier>(SESSION_VERIFIER_TOKEN);
  return { session: await verifier.verify(token) };
}

