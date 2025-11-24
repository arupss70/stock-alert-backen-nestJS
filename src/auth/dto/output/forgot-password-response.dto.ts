import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class ForgotPasswordResponseDto {
  @Expose()
  @ApiProperty({ example: 'Password reset link sent to your email' })
  email: string;
}