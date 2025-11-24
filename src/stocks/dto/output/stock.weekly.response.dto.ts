//dto/output/stock.response.dto.ts
import { ApiProperty, ApiExtraModels, getSchemaPath } from '@nestjs/swagger';
import { Expose } from 'class-transformer';
import { MetaDataDto } from './meta-data.response.dto';
import { TimeSeriesEntryDto } from './time-series-entry.response.dto';

@ApiExtraModels(TimeSeriesEntryDto)
export class StockWeeklyResponse {
  @Expose()
  @ApiProperty({ type: MetaDataDto })
  metaData: MetaDataDto;

  @Expose()
  @ApiProperty({
    type: 'object',
    additionalProperties: {
      $ref: getSchemaPath(TimeSeriesEntryDto),
    },
  })
  timeSeriesWeekly: Record<string, TimeSeriesEntryDto>;
}
