import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { PayloadTooLargeFilter } from './common/filters/payload-too-large.filter';
import { SequelizeExceptionFilter } from './common/filters/sequelize-exception.filter';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api');
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
  app.useGlobalFilters(new SequelizeExceptionFilter(), new PayloadTooLargeFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Автосервис API')
    .setDescription('REST API курсового проекта «Автосервис»')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig));

  const port = Number(app.get(ConfigService).get('PORT', 3000));
  await app.listen(port);
  console.log(`Сервер запущен: http://localhost:${port}/api`);
}

void bootstrap();
