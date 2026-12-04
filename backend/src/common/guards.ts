import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { Perfil } from '@prisma/client';
import { PERFIS_KEY, UsuarioToken } from './auth.decorators';

/** Exige um JWT valido no cabecalho Authorization: Bearer <token>. */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}

/** Verifica se o perfil do usuario esta entre os exigidos por @Perfis(...). */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const exigidos = this.reflector.getAllAndOverride<Perfil[]>(PERFIS_KEY, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!exigidos?.length) return true;
    const usuario: UsuarioToken | undefined = ctx.switchToHttp().getRequest().user;
    return !!usuario && exigidos.includes(usuario.perfil);
  }
}
