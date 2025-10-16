// apps/api/src/shared/infrastructure/prisma/prisma.module.ts
// @file: Módulo de Prisma.
// @description: Exporta el PrismaService para que esté disponible para inyección
//               en otros módulos de la aplicación.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global() // Hacemos el módulo global para no tener que importarlo en cada módulo de dominio.
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
