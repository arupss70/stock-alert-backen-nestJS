import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class UserResponseDto {
  @Expose()
  @ApiProperty({
    type: String,
    example: '9f1b2c3d-4e5f-6789-abcd-0123456789ab',
  })
  id: string;

  @Expose()
  @ApiProperty({ type: String, example: 'user@example.com' })
  email: string;

  @Expose()
  @ApiProperty({ type: String, example: '+1-800-123-4567' })
  phone: string;

  @Expose()
  @ApiProperty({
    type: String,
    format: 'date-time',
    example: '2025-10-28T10:00:00.000Z',
  })
  createdAt: Date;
}
