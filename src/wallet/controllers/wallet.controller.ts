import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Logger,
  NotFoundException,
  Param,
  Post,
} from '@nestjs/common';
import { WalletService } from '../services/wallet.service';
import { FundWalletDto } from '../dtos/fund-wallet.dto';
import { TransferWalletDto } from '../dtos/transfer-wallet.dto';

@Controller('wallet')
export class WalletController {
  private readonly logger = new Logger('WalletController');

  constructor(private readonly walletService: WalletService) {}

  @HttpCode(HttpStatus.CREATED)
  @Get('create')
  public async createWallet() {
    const wallet = await this.walletService.createWallet();
    this.logger.log(`Wallet ${wallet.id} created successfully`);
    return {
      message: 'Wallet created successfully',
      statusCode: HttpStatus.CREATED,
      status: 'success',
      data: {
        id: wallet.id,
        balance: wallet.balance,
        currency: wallet.currency,
      },
    };
  }

  @HttpCode(HttpStatus.CREATED)
  @Post('fund')
  public async fundWallet(@Body() fundWalletDto: FundWalletDto) {
    const { amount, walletId } = fundWalletDto;
    const wallet = await this.walletService.fundWallet(walletId, amount);

    this.logger.log(`Wallet ${wallet.id} funded successfully`);

    return {
      message: 'Wallet funded successfully',
      statusCode: HttpStatus.CREATED,
      status: 'success',
      data: {
        id: wallet.id,
        balance: wallet.balance,
        currency: wallet.currency,
      },
    };
  }

  @HttpCode(HttpStatus.OK)
  @Get(':id')
  public async getWallet(@Param('id') id: string) {
    const wallet = await this.walletService.getWalletById(id);

    if (!wallet) {
      throw new NotFoundException('Wallet not found');
    }

    return {
      message: 'Wallet retrieved successfully',
      statusCode: HttpStatus.OK,
      status: 'success',
      data: wallet,
    };
  }

  @HttpCode(HttpStatus.OK)
  @Post(':id/transfer')
  public async transferFunds(
    @Param('id') senderId: string,
    @Body() transferWalletDto: TransferWalletDto,
  ) {
    const { amount, receiverId } = transferWalletDto;
    const senderTransaction = await this.walletService.transferFunds(
      senderId,
      receiverId,
      amount,
    );

    this.logger.log(
      `Funds transferred from ${senderId} to ${receiverId} successfully`,
    );

    return {
      message: 'Wallet funds transferred successfully',
      statusCode: HttpStatus.OK,
      status: 'success',
      data: {
        id: senderTransaction.id,
        amount: senderTransaction.amount,
        type: senderTransaction.condition,
        status: senderTransaction.status,
        receiverId: senderTransaction.receiverId,
      },
    };
  }
}
