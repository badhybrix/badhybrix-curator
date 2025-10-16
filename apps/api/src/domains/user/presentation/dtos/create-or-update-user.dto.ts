// apps/api/src/domains/user/presentation/dtos/create-or-update-user.dto.ts
// @file: DTO para el comando de creación/actualización de usuario.
// @description: Define el contrato de datos para el comando.
// @version: 1.0.0
// @author: L.I.A Legacy

import { z } from 'zod';

// Usamos el UserSchema soberano y seleccionamos solo los campos necesarios.
// Esto garantiza que el DTO siempre estará alineado con nuestro contrato.
export const CreateOrUpdateUserDtoSchema = z.object({
  spotifyId: z.string(),
  displayName: z.string(),
  email: z.string().email(),
  avatarUrl: z.string().url().nullable(),
});

export type CreateOrUpdateUserDto = z.infer<typeof CreateOrUpdateUserDtoSchema>;
