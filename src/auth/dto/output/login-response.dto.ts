import { ApiProperty } from '@nestjs/swagger';
import { UserResponseDto } from '../../../users/dto/output/user-response.dto';
import { Expose, Type } from 'class-transformer';

export class LoginResponseDto {
  @Expose()
  @ApiProperty({ type: () => UserResponseDto })
  @Type(() => UserResponseDto)
  user: UserResponseDto;

  @Expose()
  @ApiProperty({ type: String, example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  token: string;
  
  @Expose()
  @ApiProperty({ type: String, example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  refreshToken: string;
}