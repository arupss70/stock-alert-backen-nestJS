import {
  Controller,
  Post,
  Body,
  Res,
  ClassSerializerInterceptor,
  UseInterceptors,
  Headers,
} from '@nestjs/common';
import { Response } from 'express';
import {
  ApiTags,
  ApiOperation,
  ApiBadRequestResponse,
  ApiHeader,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import {
  LoginDto,
  SignupDto,
  ForgotPasswordDto,
  ResetPasswordDto,
  VerifyOtpDto,
} from './dto/input';
import {
  LoginResponseDto,
  SignupResponseDto,
  ForgotPasswordResponseDto,
  ResetPasswordResponseDto,
  VerifyOtpResponseDto,
} from './dto/output';

import { authMessages } from '../utils/messages';
import { ApiCommonResponse } from '../common/decorators/api-common-response.decorator';
import { BadRequestResponseDto } from 'src/common/dto/bad-request-response.dto';

@ApiTags('Authentication')
@Controller('auth/v1')
@UseInterceptors(ClassSerializerInterceptor)
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @ApiOperation({ summary: authMessages.operationLogin })
  @ApiCommonResponse(LoginResponseDto, 201, authMessages.loginSuccess)
  @ApiBadRequestResponse({
    description: authMessages.loginFailed,
    type: BadRequestResponseDto,
  })
  async login(
    @Body() loginDto: LoginDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return await this.authService.login(loginDto, response);
  }

  @Post('signup')
  @ApiCommonResponse(SignupResponseDto, 201, authMessages.signupSuccess)
  @ApiBadRequestResponse({
    description: authMessages.signupFailed,
    type: BadRequestResponseDto,
  })
  async signup(
    @Body() signupDto: SignupDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return await this.authService.signup(signupDto, response);
  }

  @Post('verify-otp')
  @ApiCommonResponse(VerifyOtpResponseDto, 201, authMessages.verifyOTPSuccess)
  @ApiBadRequestResponse({
    description: authMessages.verifyOTPFailed,
    type: BadRequestResponseDto,
  })
  async verifyOtp(
    @Body() verifyOtpDto: VerifyOtpDto,
    @Headers('x-otp-session-token') otpSessionToken: string,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.verifyOtp(
      { ...verifyOtpDto, otpSessionToken },
      response,
    );
  }

  @Post('forgot-password')
  @ApiCommonResponse(ForgotPasswordResponseDto)
  @ApiBadRequestResponse({
    description: authMessages.ForgotPasswordFailed,
    type: BadRequestResponseDto,
  })
  async forgotPassword(@Body() forgotPasswordDto: ForgotPasswordDto) {
    return await this.authService.forgotPassword(forgotPasswordDto);
  }

  @Post('reset-password')
  @ApiCommonResponse(ResetPasswordResponseDto)
  @ApiHeader({
    name: 'x-reset-token',
    required: true,
    description: 'Reset Token sent in email',
  })
  @ApiBadRequestResponse({
    description: authMessages.errorMessage.resetPasswordFailed,
    type: BadRequestResponseDto,
  })
  async resetPassword(
    @Body() resetPasswordDto: ResetPasswordDto,
    @Headers('x-reset-token') token: string,
  ) {
    return this.authService.resetPassword({
      token,
      newPassword: resetPasswordDto.newPassword,
    });
  }

  @Post('logout')
  @ApiCommonResponse(Object, 200, 'Logged out successfully')
  async logout(@Res({ passthrough: true }) response: Response) {
     return this.authService.logout(response);
  }
}
