//dto/input/stock.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class StockDailyInput {
  @ApiProperty({ example: 'AAPL' })
  @IsString()
  @IsNotEmpty()
  ticker: string;
}
