import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { DbModule } from './infrastructure/db/db.module';
import { WalletModule } from './wallet/wallet.module';

@Module({
  imports: [DbModule, WalletModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
