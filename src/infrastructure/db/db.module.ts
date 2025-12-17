import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Wallet } from './entities/wallet/wallet.entity';
import { Transaction } from './entities/transactions/transactions.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: 'novacrust.db',
      entities: [Wallet, Transaction],
      synchronize: true,
    }),
  ],
  exports: [],
  // providers: [WalletModule],
})
export class DbModule {}
