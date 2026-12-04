import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { Perfil } from '@prisma/client';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsuarioToken } from '../common/auth.decorators';
import { PrismaService } from '../prisma/prisma.service';

interface JwtPayload {
  sub: number;
  email: string;
  perfil: Perfil;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
    });
  }

  /**
   * O token so vale se o usuario ainda existir: uma conta excluida recebe 401 (e nao erro 500),
   * e o perfil vem do banco, entao mudancas de perfil valem na proxima requisicao.
   */
  async validate(payload: JwtPayload): Promise<UsuarioToken> {
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: payload.sub },
      select: { id: true, email: true, perfil: true },
    });
    if (!usuario) throw new UnauthorizedException('Sessao invalida. Entre novamente.');
    return usuario;
  }
}
