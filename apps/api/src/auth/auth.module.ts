// apps/api/src/auth/auth.module.ts
// @file: Módulo de Autenticación.
// @description: Configura Passport y JWT para toda la aplicación.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    PassportModule,
    ConfigModule, // Aseguramos que ConfigService esté disponible
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: { expiresIn: '7d' }, // Los tokens expirarán en 7 días
      }),
      inject: [ConfigService],
    }),
  ],
  exports: [JwtModule], // Exportamos JwtModule para que otros módulos puedan usar JwtService
})
export class AuthModule {}
