import { Test, TestingModule } from '@nestjs/testing';
import { WalletService } from './wallet.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';
import { Wallet } from 'src/infrastructure/db/entities/wallet/wallet.entity';
import { Transaction } from 'src/infrastructure/db/entities/transactions/transactions.entity';
import { BadRequestException, NotFoundException } from '@nestjs/common';

describe('WalletService', () => {
  let service: WalletService;
  let walletRepo;
  let transactionRepo;
  let dataSource;
  let manager;

  beforeEach(async () => {
    manager = {
      save: jest.fn(),
      findOne: jest.fn(),
    };

    walletRepo = {
      create: jest.fn(),
      save: jest.fn(),
      findOne: jest.fn(),
    };

    transactionRepo = {
      create: jest.fn(),
      save: jest.fn(),
    };

    dataSource = {
      transaction: jest.fn().mockImplementation(async (cb) => {
        return await cb(manager);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WalletService,
        { provide: getRepositoryToken(Wallet), useValue: walletRepo },
        { provide: getRepositoryToken(Transaction), useValue: transactionRepo },
        { provide: DataSource, useValue: dataSource },
      ],
    }).compile();

    service = module.get<WalletService>(WalletService);
  });

  it('should create a wallet', async () => {
    const mockWallet = { id: '1', balance: 0, currency: 'USD' };
    walletRepo.create.mockReturnValue(mockWallet);
    walletRepo.save.mockResolvedValue(mockWallet);

    const result = await service.createWallet();

    expect(result).toEqual(mockWallet);
    expect(walletRepo.save).toHaveBeenCalled();
  });

  it('should find a wallet by id', async () => {
    const mockWallet = { id: '1', balance: 100 };
    walletRepo.findOne.mockResolvedValue(mockWallet);

    const result = await service.getWalletById('1');

    expect(result).toEqual(mockWallet);
    expect(walletRepo.findOne).toHaveBeenCalledWith({
      where: { id: '1' },
      relations: ['transactions'],
    });
  });

  describe('fundWallet', () => {
    it('should add funds and save a transaction', async () => {
      const wallet = { id: '1', balance: 100 };
      walletRepo.findOne.mockResolvedValue(wallet);

      await service.fundWallet('1', 50);

      expect(wallet.balance).toBe(150);

      expect(manager.save).toHaveBeenCalledWith(wallet);

      expect(manager.save).toHaveBeenCalledTimes(2);
    });

    it('should fail if wallet not found', async () => {
      walletRepo.findOne.mockResolvedValue(null);
      await expect(service.fundWallet('999', 50)).rejects.toThrow(
        NotFoundException,
      );
    });

    it('should fail if amount is invalid', async () => {
      await expect(service.fundWallet('1', -10)).rejects.toThrow(
        BadRequestException,
      );
    });
  });

  describe('transferFunds', () => {
    it('should transfer funds atomically', async () => {
      const sender = { id: 'A', balance: 100 };
      const receiver = { id: 'B', balance: 50 };

      manager.findOne
        .mockResolvedValueOnce(sender)
        .mockResolvedValueOnce(receiver);

      const mockTx = { id: 'tx1', amount: -20 };
      transactionRepo.create.mockReturnValue(mockTx);

      const result = await service.transferFunds('A', 'B', 20);

      expect(sender.balance).toBe(80);
      expect(receiver.balance).toBe(70);
      expect(manager.save).toHaveBeenCalled();
      expect(result).toEqual(mockTx);
    });

    it('should fail if insufficient balance', async () => {
      const sender = { id: 'A', balance: 10 };
      const receiver = { id: 'B', balance: 50 };

      manager.findOne
        .mockResolvedValueOnce(sender)
        .mockResolvedValueOnce(receiver);

      await expect(service.transferFunds('A', 'B', 100)).rejects.toThrow(
        BadRequestException,
      );
    });
  });
});
