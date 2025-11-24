import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class LogoutResponseDto {
  @Expose()
  @ApiProperty({ example: 'Logout successfully' })
  message: string;
}
