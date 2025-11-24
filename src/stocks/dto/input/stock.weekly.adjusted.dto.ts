//dto/input/stock.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, Length } from 'class-validator';

export class StockWeeklyAdjustedInput {
  @ApiProperty({ example: 'AAPL' })
  @IsString()
  @IsNotEmpty()
  ticker: string;
}
