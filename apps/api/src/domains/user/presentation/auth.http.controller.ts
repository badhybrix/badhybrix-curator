// apps/api/src/domains/user/presentation/auth.http.controller.ts
// @file: Controlador HTTP Soberano para la Autenticación.
// @description: Orquesta el flujo de autenticación, actuando como la capa de
//               traducción entre el protocolo OAuth2/HTTP y el lenguaje del dominio.
//               No contiene lógica de negocio; su única responsabilidad es delegar.
// @version: 2.0.0 (Elite Refactor & Holistic Vision)
// @author: L.I.A Legacy & RaZ Podestá

import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { CommandBus } from '@nestjs/cqrs';
import { AuthGuard } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { Response, Request } from 'express';
import { createLogger, Logger } from '@/heimdall';
import { CreateOrUpdateUserCommand } from '../application/commands/create-or-update-user.command';
import { CreateOrUpdateUserDtoSchema, CreateOrUpdateUserDto } from './dtos/create-or-update-user.dto';
import { InternalApiKeyGuard } from '~/auth/internal-api-key.guard'; // (Asumido creado)

/**
 * @interface SpotifyProfile
 * @description Define la estructura esperada del perfil de usuario que Passport-Spotify nos entrega.
 */
interface SpotifyProfile {
  id: string;
  displayName: string;
  emails: Array<{ value: string }>;
  photos: Array<{ value: string }>;
}

/**
 * @class AuthHttpController
 * @description Maneja todas las peticiones HTTP relacionadas con la autenticación
 *              y la sincronización de usuarios.
 */
@Controller('v1/auth')
export class AuthHttpController {
  private readonly logger: Logger;
  private readonly frontendUrl: string;

  constructor(
    private readonly commandBus: CommandBus,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.logger = createLogger(AuthHttpController.name);
    this.frontendUrl = this.configService.get<string>('FRONTEND_URL', 'http://localhost:4200');
  }

  /**
   * @method spotifyLoginInitiate
   * @description [DEPRECADO en el nuevo flujo híbrido] Endpoint inicial que redirige al
   *              usuario a la página de consentimiento de Spotify. Mantenido por si
   *              se necesita un flujo iniciado por el backend en el futuro.
   */
  @Get('spotify')
  @UseGuards(AuthGuard('spotify'))
  async spotifyLoginInitiate(): Promise<void> {
    // La lógica es manejada por el guardián de Passport; esta función no se ejecuta.
  }

  /**
   * @method spotifyLoginCallback
   * @description [DEPRECADO en el nuevo flujo híbrido] Endpoint de callback para el flujo
   *              OAuth2 tradicional iniciado por el backend.
   */
  @Get('spotify/callback')
  @UseGuards(AuthGuard('spotify'))
  async spotifyLoginCallback(@Req() request: Request, @Res() response: Response): Promise<void> {
     // ... Lógica de la versión anterior que ahora está en desuso ...
  }

  /**
   * @method syncUserFromFrontend
   * @description [NUEVO FLUJO SOBERANO] Endpoint interno y seguro para que el servidor de Next.js
   *              sincronice un perfil de usuario de Spotify. Crea o actualiza el usuario
   *              en nuestra base de datos y devuelve la entidad completa.
   * @param {CreateOrUpdateUserDto} dto - El DTO con los datos del perfil de Spotify.
   * @returns {Promise<any>} El objeto de la entidad de usuario persistida.
   * @throws {HttpException} Si la validación o el caso de uso fallan.
   */
  @Post('sync')
  @UseGuards(InternalApiKeyGuard) // Protegido por una clave de API secreta.
  async syncUserFromFrontend(@Body() dto: CreateOrUpdateUserDto): Promise<any> {
    const task = this.logger.startTask({
      domain: 'AUTH',
      entity: 'USER',
      action: 'SYNCHRONIZE'
    }, 'Sincronizando usuario desde el frontend');
    this.logger.taskStep(task, 'Petición de sincronización recibida', 'IN_PROGRESS', { spotifyId: dto.spotifyId });

    // 1. Guardian de Contrato (Pilar 8): Validar el payload de entrada.
    const validationResult = CreateOrUpdateUserDtoSchema.safeParse(dto);
    if (!validationResult.success) {
      const errorDetail = { errors: validationResult.error.flatten().fieldErrors };
      this.logger.warn('Validación del DTO de sincronización fallida', errorDetail);
      this.logger.endTask(task, 'FAILURE', { reason: 'Invalid DTO' });
      throw new HttpException({
        message: 'Datos de entrada para la sincronización son inválidos.',
        ...errorDetail,
      }, HttpStatus.BAD_REQUEST);
    }
    this.logger.taskStep(task, 'DTO validado', 'IN_PROGRESS');

    // 2. Despachar el Comando a la capa de aplicación.
    const command = new CreateOrUpdateUserCommand(validationResult.data);
    const result = await this.commandBus.execute(command);

    // 3. Manejar el resultado del caso de uso.
    if (result.isErr()) {
      const error = result.unwrapErr();
      this.logger.error('Fallo crítico al ejecutar CreateOrUpdateUserCommand', error);
      this.logger.endTask(task, 'FAILURE', { error: error.message });
      throw new HttpException('Error interno al procesar el perfil del usuario.', HttpStatus.INTERNAL_SERVER_ERROR);
    }

    const userEntity = result.unwrap();
    this.logger.endTask(task, 'SUCCESS', { userId: userEntity.id });

    // 4. Devolver la entidad de dominio como un objeto plano.
    // Nunca exponemos la instancia de la clase, solo sus datos.
    return userEntity.toObject();
  }
}
