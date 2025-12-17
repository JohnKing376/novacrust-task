import { IsNotEmpty, IsNumber, IsString, IsUUID } from 'class-validator';

export class FundWalletDto {
  @IsString()
  @IsNotEmpty()
  @IsUUID()
  walletId: string;

  @IsNumber()
  @IsNotEmpty()
  amount: number;
}
