import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import { Perfil } from '@prisma/client';

/** Dados do usuario extraidos do JWT (ver JwtStrategy.validate). */
export interface UsuarioToken {
  id: number;
  email: string;
  perfil: Perfil;
}

export const PERFIS_KEY = 'perfis';
/** Restringe a rota a determinados perfis. Usar junto com RolesGuard. */
export const Perfis = (...perfis: Perfil[]) => SetMetadata(PERFIS_KEY, perfis);

/** Injeta o usuario autenticado no handler: metodo(@UsuarioAtual() u: UsuarioToken) */
export const UsuarioAtual = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): UsuarioToken => ctx.switchToHttp().getRequest().user,
);
