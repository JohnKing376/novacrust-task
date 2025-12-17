import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Wallet } from '../wallet/wallet.entity';
import { TransactionType } from './enums/transactions.enums';

@Entity()
export class Transaction {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({
    default: 'USD',
  })
  currency: string;

  @Column({
    default: 0,
  })
  amount: number;

  @Column({
    enum: TransactionType,
    type: 'simple-enum',
  })
  condition: TransactionType;

  @Column({
    default: 'pending',
  })
  status: string;

  @Column({ nullable: true })
  receiverId: string;

  @ManyToOne(() => Wallet, (wallet) => wallet.transactions)
  wallet: Wallet;
}
