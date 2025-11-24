import { ApiProperty } from '@nestjs/swagger';
import { Expose } from 'class-transformer';

export class BadRequestResponseDto {
  @Expose()
  @ApiProperty({ example: 400 })
  statusCode!: number;

  @Expose()
  @ApiProperty({ example: 'Bad request' })
  message!: string;

  @Expose()
  @ApiProperty({ example: 'Validation failed' })
  error!: string;

  static create(message: string, error: string, statusCode = 400): BadRequestResponseDto {
    const dto = new BadRequestResponseDto();
    dto.statusCode = statusCode;
    dto.message = message;
    dto.error = error;
    return dto;
  }
}
