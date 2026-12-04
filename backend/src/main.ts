import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Atras do proxy da hospedagem (Render), o IP real do visitante vem no X-Forwarded-For.
  // Sem isso o rate limit trataria todos os visitantes como um unico IP.
  app.set('trust proxy', 1);
  app.use(helmet());
  app.enableCors({ origin: process.env.CORS_ORIGIN?.split(',').map((o) => o.trim()) ?? 'http://localhost:5173' });
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }),
  );

  const config = new DocumentBuilder()
    .setTitle('Mesotecto API')
    .setDescription('Monitor de terremotos e atividade sismica (dados do USGS)')
    .setVersion('0.1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, config));

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port, '0.0.0.0'); // 0.0.0.0: aceita conexoes de fora do container (Render)
  console.log(`API na porta ${port}  |  rotas em /api  |  Swagger em /api/docs`);
}
bootstrap();
