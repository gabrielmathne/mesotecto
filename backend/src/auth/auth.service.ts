import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Usuario } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { PrismaService } from '../prisma/prisma.service';
import { LoginDto, RegistrarDto } from './auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
  ) {}

  async registrar(dto: RegistrarDto) {
    const email = dto.email.toLowerCase();
    if (await this.prisma.usuario.findUnique({ where: { email } })) {
      throw new ConflictException('E-mail ja cadastrado');
    }
    const usuario = await this.prisma.usuario.create({
      data: { nome: dto.nome, email, senhaHash: await bcrypt.hash(dto.senha, 10) },
    });
    return this.gerarResposta(usuario);
  }

  async login(dto: LoginDto) {
    const usuario = await this.prisma.usuario.findUnique({ where: { email: dto.email.toLowerCase() } });
    // Mesma mensagem para e-mail ou senha errados (nao revela quais e-mails existem)
    if (!usuario || !(await bcrypt.compare(dto.senha, usuario.senhaHash))) {
      throw new UnauthorizedException('E-mail ou senha invalidos');
    }
    return this.gerarResposta(usuario);
  }

  async perfil(id: number) {
    const usuario = await this.prisma.usuario.findUniqueOrThrow({ where: { id } });
    return this.semSenha(usuario);
  }

  async excluirConta(id: number) {
    // Cascade remove alertas, favoritos e notificacoes (LGPD)
    await this.prisma.usuario.delete({ where: { id } });
  }

  private gerarResposta(usuario: Usuario) {
    const token = this.jwt.sign({ sub: usuario.id, email: usuario.email, perfil: usuario.perfil });
    return { token, usuario: this.semSenha(usuario) };
  }

  private semSenha({ senhaHash: _omitido, ...resto }: Usuario) {
    return resto;
  }
}
