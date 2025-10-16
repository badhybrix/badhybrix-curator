// apps/api/src/shared/infrastructure/prisma/prisma.service.ts
// @file: Servicio de Prisma.
// @description: Encapsula el cliente de Prisma y su ciclo de vida dentro de la app NestJS.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    // Conecta a la base de datos cuando el módulo es inicializado.
    await this.$connect();
  }
}
