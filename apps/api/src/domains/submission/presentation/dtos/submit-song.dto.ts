// apps/api/src/domains/submission/presentation/dtos/submit-song.dto.ts
// @file: DTO para el comando de envío de canción.
// @version: 1.0.0
// @author: L.I.A Legacy

import { z } from 'zod';

export const SubmitSongDtoSchema = z.object({
  trackUrl: z.string().url({ message: 'Debe proporcionar una URL de canción de Spotify válida.' }),
  // Simulamos que obtenemos estos datos de una llamada a la API de Spotify
  trackId: z.string(),
  trackTitle: z.string(),
  trackArtist: z.string(),
  // El ID del usuario que envía la canción lo obtendremos de la sesión autenticada.
  submittedById: z.string().uuid(),
});

export type SubmitSongDto = z.infer<typeof SubmitSongDtoSchema>;
