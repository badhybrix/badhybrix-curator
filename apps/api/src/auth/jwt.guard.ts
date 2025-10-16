// apps/api/src/auth/jwt.guard.ts
// @file: Guardián de Autenticación JWT Soberano.
// @description: Protege los endpoints de la API verificando la validez de un
//               JSON Web Token presente en las cookies de la petición.
// @version: 1.0.0
// @author: L.I.A Legacy

import { Injectable, ExecutionContext } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Observable } from 'rxjs';

/**
 * @class JwtAuthGuard
 * @extends {AuthGuard('jwt')}
 * @description Un guardián que activa la estrategia JWT de Passport. Si el token
 *              es válido, permite el acceso. Si es inválido o no existe,
 *              automáticamente devuelve una respuesta 401 Unauthorized.
 */
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    // Aquí se podrían añadir lógicas personalizadas antes de invocar la estrategia.
    // Por ahora, el comportamiento por defecto de AuthGuard es suficiente.
    return super.canActivate(context);
  }
}
