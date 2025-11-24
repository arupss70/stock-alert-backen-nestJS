import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ResetPasswordResponseDto {
  @Expose()
  @ApiProperty({ example: 'Password has been reset successfully' })
  message: string;
}