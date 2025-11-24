//dto/output/time-series-entry.response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class TimeSeriesEntryDto {
  @Expose()
  @ApiProperty()
  open: string;

  @Expose()
  @ApiProperty()
  high: string;

  @Expose()
  @ApiProperty()
  low: string;

  @Expose()
  @ApiProperty()
  close: string;

  @Expose()
  @ApiProperty()
  volume: string;
}
