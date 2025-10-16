// apps/api/src/auth/roles.guard.ts
// @file: Guardián de Autorización por Roles Soberano.
// @description: Protege endpoints asegurando que el usuario autenticado
//               posea uno de los roles requeridos para acceder al recurso.
// @version: 1.0.0 (Elite Implementation)
// @author: L.I.A Legacy

import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { UserRole } from '@/schemas/user.schema';
import { createLogger, Logger } from '@/heimdall';

/**
 * @class RolesGuard
 * @implements {CanActivate}
 * @description Un guardián de NestJS que compara los roles de un usuario
 *              (obtenidos del token JWT verificado) con los roles requeridos
 *              definidos en los metadatos de una ruta.
 */
@Injectable()
export class RolesGuard implements CanActivate {
  private readonly logger: Logger;

  /**
   * @param {Reflector} reflector - Servicio de NestJS para leer metadatos de decoradores.
   */
  constructor(private reflector: Reflector) {
    this.logger = createLogger(RolesGuard.name);
  }

  /**
   * @method canActivate
   * @description Lógica principal del guardián.
   * @param {ExecutionContext} context - El contexto de la petición entrante.
   * @returns {boolean} `true` si el usuario tiene el rol permitido, de lo contrario lanza una excepción.
   * @throws {ForbiddenException} Si el usuario no tiene el rol requerido.
   */
  canActivate(context: ExecutionContext): boolean {
    const task = this.logger.startTask({
        domain: 'AUTH',
        entity: 'AUTHORIZATION',
        action: 'ROLE_CHECK'
    }, 'Verificando autorización de rol');

    // 1. Obtener los roles requeridos desde los metadatos del decorador @Roles().
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    // Si no se definen roles en el endpoint, se permite el acceso por defecto.
    if (!requiredRoles || requiredRoles.length === 0) {
      this.logger.endTask(task, 'SUCCESS', { reason: 'No roles required' });
      return true;
    }
    this.logger.taskStep(task, 'Roles requeridos identificados', 'IN_PROGRESS', { requiredRoles });

    // 2. Obtener el objeto de usuario desde la petición (adjuntado por JwtAuthGuard).
    const request = context.switchToHttp().getRequest();
    const user = request.user;

    // 3. Guardia de Contrato: Verificar si el objeto de usuario y su rol existen.
    if (!user || !user.role) {
      this.logger.warn('Intento de verificación de rol sin un usuario en la petición. JwtAuthGuard podría faltar.', { path: request.url });
      this.logger.endTask(task, 'FAILURE', { reason: 'User object not found on request' });
      throw new ForbiddenException('No se pudo determinar el rol del usuario.');
    }

    // 4. Lógica de Autorización: Comprobar si el rol del usuario está en la lista de roles permitidos.
    const hasRequiredRole = requiredRoles.some((role) => user.role === role);

    if (hasRequiredRole) {
      this.logger.endTask(task, 'SUCCESS', { userId: user.id, role: user.role });
      return true;
    } else {
      this.logger.warn('Acceso denegado por falta de rol', { userId: user.id, userRole: user.role, requiredRoles });
      this.logger.endTask(task, 'FAILURE', { reason: 'Role mismatch' });
      throw new ForbiddenException('No tienes permiso para acceder a este recurso.');
    }
  }
}
