// apps/api/src/domains/submission/application/commands/submit-song.command.ts
// @file: Comando para enviar una nueva canción.
// @description: Representa la intención de ejecutar el caso de uso.
// @version: 1.0.0
// @author: L.I.A Legacy

import { SubmitSongDto } from '../../presentation/dtos/submit-song.dto';

export class SubmitSongCommand {
  constructor(public readonly dto: SubmitSongDto) {}
}
