import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectDataSource, InjectRepository } from '@nestjs/typeorm';
import { Wallet } from 'src/infrastructure/db/entities/wallet/wallet.entity';
import { Transaction } from 'src/infrastructure/db/entities/transactions/transactions.entity';
import { TransactionType } from 'src/infrastructure/db/entities/transactions/enums/transactions.enums';
import { DataSource, Repository } from 'typeorm';

@Injectable()
export class WalletService {
  constructor(
    @InjectRepository(Wallet)
    private readonly walletRepository: Repository<Wallet>,

    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,

    @InjectDataSource()
    private readonly dataSource: DataSource,
  ) {}

  /**
   * @public
   * @description Create a new wallet.
   * @returns Promise<Wallet> The created wallet.
   * @memberof WalletService
   */
  public async createWallet(): Promise<Wallet> {
    const wallet = this.walletRepository.create();
    await this.walletRepository.save(wallet);
    return wallet;
  }

  /**
   * @public
   * @description Fund a wallet.
   * @param id The ID of the wallet to fund.
   * @param amount The amount to fund.
   * @memberof WalletService
   */
  public async fundWallet(walletId: string, amount: number) {
    if (amount <= 0) {
      throw new BadRequestException('Invalid Amount');
    }

    const wallet = await this.getWalletById(walletId);

    if (!wallet) {
      throw new NotFoundException('Wallet not Found');
    }

    await this.dataSource.transaction(async (manager) => {
      wallet.balance += amount;
      await manager.save(wallet);

      const transaction = this.transactionRepository.create({
        wallet: wallet,
        amount: amount,
        condition: TransactionType.FUND,
        status: 'success',
      });
      await manager.save(transaction);
    });

    return wallet;
  }

  /**
   * @public
   * @description Get a wallet by its ID.
   * @param id The ID of the wallet to retrieve.
   * @returns Promise<Wallet | null> The wallet or null if not found.
   * @memberof WalletService
   */
  public async getWalletById(id: string): Promise<Wallet | null> {
    return await this.walletRepository.findOne({
      where: { id },
      relations: ['transactions'],
    });
  }

  /**
   * @public
   * @description Transfer funds between two wallets.
   * @param senderId The ID of the sender wallet.
   * @param receiverId The ID of the receiver wallet.
   * @param amount The amount to transfer.
   * @returns Promise<void>
   * @memberof WalletService
   */
  public async transferFunds(
    senderId: string,
    receiverId: string,
    amount: number,
  ) {
    if (amount <= 0) {
      throw new BadRequestException('Invalid Amount');
    }

    return await this.dataSource.transaction(async (manager) => {
      const senderWallet = await manager.findOne(Wallet, {
        where: { id: senderId },
      });
      const receiverWallet = await manager.findOne(Wallet, {
        where: { id: receiverId },
      });

      if (!senderWallet) {
        throw new NotFoundException('Wallet not Found');
      }
      if (!receiverWallet) {
        throw new NotFoundException('Receiver Wallet not Found');
      }

      if (senderWallet.balance < amount) {
        throw new BadRequestException('Insufficient Wallet Balance');
      }

      senderWallet.balance -= amount;
      receiverWallet.balance += amount;

      await manager.save([senderWallet, receiverWallet]);

      const senderTransaction = this.transactionRepository.create({
        wallet: senderWallet,
        amount: -amount,
        condition: TransactionType.TRANSFER,
        status: 'success',
        receiverId,
      });

      const receiverTransaction = this.transactionRepository.create({
        wallet: receiverWallet,
        amount: amount,
        condition: TransactionType.CREDIT,
        status: 'success',
        receiverId,
      });

      await manager.save([senderTransaction, receiverTransaction]);

      return senderTransaction;
    });
  }
}
