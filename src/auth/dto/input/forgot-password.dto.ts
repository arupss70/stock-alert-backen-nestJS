import { IsEmail, IsString, MinLength, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import {  commonMessages } from 'src/utils/messages';

export class ForgotPasswordDto {
  @ApiProperty({ example: 'example@example.com' })
  @IsNotEmpty({ message: commonMessages.emailRequired })
  @IsEmail({}, { message: commonMessages.isEmail })
  email: string;
}