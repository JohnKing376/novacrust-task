import {
  IsNumber,
  IsPositive,
  IsUUID,
  IsNotEmpty,
  IsString,
} from 'class-validator';

export class TransferWalletDto {
  @IsNotEmpty()
  @IsUUID()
  @IsString()
  receiverId: string;

  @IsNumber()
  @IsPositive()
  amount: number;
}
