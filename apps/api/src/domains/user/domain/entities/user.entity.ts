// apps/api/src/domains/user/domain/entities/user.entity.ts
// @file: Entidad Soberana del Dominio User.
// @description: Representa a un usuario del sistema, encapsulando sus propiedades y lógica de negocio.
//               Se alinea con el Contrato Soberano `UserSchema` de Zod.
// @version: 1.0.0
// @author: L.I.A Legacy

import { z } from 'zod';
import { randomUUID } from 'crypto';
import { User, UserSchema } from '@/schemas/user.schema'; // Importamos de nuestro paquete soberano

// Usamos oxide.ts para un manejo de errores funcional y robusto (Pilar 8)
import { Result, Ok, Err } from 'oxide.ts';

// Propiedades necesarias para CREAR un nuevo usuario.
// Omitimos los campos que se generan automáticamente (id, createdAt, updatedAt, role).
type CreateUserProps = Omit<User, 'id' | 'createdAt' | 'updatedAt' | 'role'>;

export class UserEntity {
  private constructor(private props: User) {}

  public static create(
    props: CreateUserProps,
  ): Result<UserEntity, Error> {

    // Guardian de Contrato (Pilar 8): Validamos los datos de entrada contra el schema.
    const validationResult = UserSchema.partial().safeParse(props);

    if (!validationResult.success) {
      return Err(new Error(`Validación fallida para User: ${validationResult.error.message}`));
    }

    const newUserProps: User = {
      id: randomUUID(),
      ...props,
      role: 'ARTIST', // Rol por defecto
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    return Ok(new UserEntity(newUserProps));
  }

  // Método para reconstituir una entidad desde la base de datos.
  public static fromPersistence(props: User): UserEntity {
    return new UserEntity(props);
  }

  // Getters para acceder a las propiedades de forma segura y controlada.
  get id(): string { return this.props.id; }
  get spotifyId(): string { return this.props.spotifyId; }
  get displayName(): string { return this.props.displayName; }
  get email(): string { return this.props.email; }

  // Método para exportar el estado de la entidad a un objeto plano (POJO).
  public toObject(): User {
    return { ...this.props };
  }
}
