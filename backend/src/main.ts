import 'dotenv/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.enableCors({
    origin: '*', // MVP이므로 모든 오리진 허용 (배포 시 제한 필요)
  });
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
