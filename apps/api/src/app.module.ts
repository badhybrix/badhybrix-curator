// apps/api/src/app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module';
import { PrismaModule } from './shared/infrastructure/prisma/prisma.module';
import { UserModule } from './domains/user/user.module';

@Module({
  imports: [
    // Carga las variables de entorno de .env y las hace disponibles globalmente
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    UserModule,
    // Aquí importaremos otros módulos de dominio (SubmissionModule, etc.)
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
