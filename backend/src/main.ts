import { ValidationPipe } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger'
import { json, urlencoded } from 'express'
import helmet from 'helmet'
import { AppModule } from './app.module'

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bodyParser: false })
  const config = app.get(ConfigService)
  app.setGlobalPrefix('api')
  app.use(json({ limit: '25mb' }))
  app.use(urlencoded({ extended: true, limit: '25mb' }))
  app.use(helmet())
  const frontendOrigins = config
    .get('FRONTEND_URL', 'http://localhost:5173')
    .split(',')
    .map((origin: string) => origin.trim())
    .filter(Boolean)

  app.enableCors({
    origin: frontendOrigins,
    credentials: true,
  })
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  const document = SwaggerModule.createDocument(app, new DocumentBuilder().setTitle('AniLover API').setVersion('1.0').addBearerAuth().build())
  SwaggerModule.setup('docs', app, document)
  await app.listen(config.get('PORT', 3000))
}

bootstrap()
