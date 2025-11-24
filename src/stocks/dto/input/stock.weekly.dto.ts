//dto/input/stock.weekly.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class StockWeeklyInput {
  @ApiProperty({ example: 'AAPL' })
  @IsString()
  @IsNotEmpty()
  ticker: string;
}