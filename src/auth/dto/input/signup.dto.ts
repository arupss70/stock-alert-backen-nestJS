import {
  IsEmail,
  IsString,
  MinLength,
  IsNotEmpty,
  Matches,
  IsPhoneNumber,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { authMessages, commonMessages } from 'src/utils/messages';

export class SignupDto {
  @ApiProperty({ example: 'example@example.com' })
  @IsNotEmpty({ message: commonMessages.emailRequired })
  @IsEmail({}, { message: commonMessages.isEmail })
  email: string;

  @ApiProperty({ example: '+1234567890' })
  @IsString()
  @IsPhoneNumber()
  @Matches(/^[+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/, {
    message: commonMessages.invalidPhoneNumber,
  })
  phone: string;

  @ApiProperty({ example: 'xxxxx123' })
  @IsNotEmpty({ message: authMessages.errorMessage.passwordIsRequired })
  @MinLength(6, {
    message: authMessages.errorMessage.passwordLengthMessage(6, 'long'),
  })
  @IsString()
  password: string;
}
