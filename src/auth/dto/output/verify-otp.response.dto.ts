import { ApiProperty } from '@nestjs/swagger';
import { Expose, Type } from 'class-transformer';
import { UserResponseDto } from '../../../users/dto/output/user-response.dto';

export class VerifyOtpResponseDto {
  @Expose()
  @ApiProperty({ type: () => UserResponseDto })
  @Type(() => UserResponseDto)
  user: UserResponseDto;

  @Expose()
  @ApiProperty({ example: 'jwt_access_token_here' })
  token: string;

  @Expose()
  @ApiProperty({ example: 'jwt_refresh_token_here' })
  refreshToken: string;
}
