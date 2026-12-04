import { Body, Controller, Delete, Get, HttpCode, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { UsuarioAtual, UsuarioToken } from '../common/auth.decorators';
import { JwtAuthGuard } from '../common/guards';
import { LoginDto, RegistrarDto } from './auth.dto';
import { AuthService } from './auth.service';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  // Limite mais restrito contra forca bruta: 5 tentativas por minuto
  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('registrar')
  registrar(@Body() dto: RegistrarDto) {
    return this.auth.registrar(dto);
  }

  @Throttle({ default: { ttl: 60_000, limit: 5 } })
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto) {
    return this.auth.login(dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('eu')
  eu(@UsuarioAtual() usuario: UsuarioToken) {
    return this.auth.perfil(usuario.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Delete('eu')
  @HttpCode(204)
  excluir(@UsuarioAtual() usuario: UsuarioToken) {
    return this.auth.excluirConta(usuario.id);
  }
}
