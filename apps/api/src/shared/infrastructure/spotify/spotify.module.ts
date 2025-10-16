// apps/api/src/shared/infrastructure/spotify/spotify.module.ts
import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { SpotifyService } from './spotify.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [SpotifyService],
  exports: [SpotifyService],
})
export class SpotifyModule {}
