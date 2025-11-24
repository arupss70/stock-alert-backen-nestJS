import { Expose } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { ObjectIdToString } from '../transforms/object-id-to-string.transform';

export class BaseDto {
  @Expose({ name: '_id' })
  @ObjectIdToString()
  @ApiProperty({
    type: String,
    description: 'Unique identifier as string',
    example: '60c72b2f9b1d8d001c8e4e60',
  })
  _id: string;

  @Expose({ name: 'createdAt' })
  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Creation timestamp',
    example: '2024-01-01T10:00:00.000Z',
  })
  createdAt?: Date;

  @Expose({ name: 'updatedAt' })
  @ApiProperty({
    type: String,
    format: 'date-time',
    description: 'Update timestamp',
    required: false,
    example: '2024-06-05T10:00:00.000Z',
  })
  updatedAt?: Date;
}
