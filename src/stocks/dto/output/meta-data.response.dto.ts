//dto/output/meta-data.response.dto.ts
import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class MetaDataDto {
  @Expose()
  @ApiProperty()
  Information: string;

  @Expose()
  @ApiProperty()
  Symbol: string;

  @Expose()
  @ApiProperty()
  LastRefreshed: string;

  @Expose()
  @ApiProperty()
  Interval: string;

  @Expose()
  @ApiProperty()
  OutputSize: string;

  @Expose()
  @ApiProperty()
  TimeZone: string;
}
