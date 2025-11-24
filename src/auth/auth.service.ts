import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { Response } from 'express';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { TokenService } from 'src/common/token.service';
import { MailService } from 'src/common/mail.service';
import * as bcrypt from 'bcrypt';
import { ResetPasswordInput } from 'src/common/interface';
import { setTokenCookie, clearTokenCookie } from '../utils/helperFuntions';
import { ConfigService } from '@nestjs/config';
import { OtpService } from './otp.service';
import {
  LoginDto,
  SignupDto,
  ForgotPasswordDto,
  VerifyOtpDto,
} from './dto/input';

import { ApiResponseDto } from '../common/dto/api-response.dto';
import { BadRequestResponseDto } from 'src/common/dto/bad-request-response.dto';
import {
  ForgotPasswordResponseDto,
  LoginResponseDto,
  LogoutResponseDto,
  ResetPasswordResponseDto,
  SignupResponseDto,
  VerifyOtpResponseDto,
} from './dto/output';
import { User } from '../users/entities/user.entity';
import { createSuccessResponse } from 'src/utils/response.util';
import { authMessages, commonMessages } from 'src/utils/messages';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private otpService: OtpService,
    private tokenService: TokenService,
    private mailService: MailService,
  ) {}

  private convertExpiryToMs(expiry: string): number {
    const match = expiry?.match(/^(\d+)([smhd])$/);
    if (!match) return 15 * 60 * 1000; // fallback 15 min

    const value = Number(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's':
        return value * 1000;
      case 'm':
        return value * 60 * 1000;
      case 'h':
        return value * 60 * 60 * 1000;
      case 'd':
        return value * 24 * 60 * 60 * 1000;
      default:
        return 15 * 60 * 1000;
    }
  }

  async verifyOtpAndLogin(
    otpSessionToken: string,
    email: string,
    otp: string,
    res: Response,
  ): Promise<LoginResponseDto> {
    try {
      // Delegate OTP validation to OtpService
      const { user, rawSessionId } = await this.otpService.verifyOtpSession(
        otpSessionToken,
        email,
        otp,
      );

      // Generate tokens and session ID
      const hashedSessionId = await bcrypt.hash(rawSessionId, 10);
      const payload = { sub: user.id, sessionId: rawSessionId };

      const { accessToken, refreshToken } = (
        await import('./utils/token.util')
      ).generateTokenPair(payload, this.jwtService, this.configService);

      if (!refreshToken) {
        throw new Error('Refresh token not generated');
      }

      // Set cookies and save session ID
      setTokenCookie(res, 'access_token', accessToken);
      setTokenCookie(res, 'refresh_token', refreshToken);
      await this.usersService.updateSessionId(user.id, hashedSessionId);

      return {
        user,
        token: accessToken,
        refreshToken,
      };
    } catch (error) {
      if (error.message === 'Invalid or expired OTP session token') {
        throw new Error('Invalid or expired OTP session token');
      }
      if (error.message === 'Email mismatch') {
        throw new Error('Email mismatch');
      }
      if (error.message === 'User not found') {
        throw new Error('User not found');
      }
      if (error.message === 'Invalid or expired OTP') {
        throw new Error('Invalid or expired OTP');
      }
      throw new Error('Login failed');
    }
  }

  async validateUser(email: string, password: string): Promise<User | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await user.validatePassword(password))) {
      return user;
    }
    return null;
  }

  async login(
    loginDto: LoginDto,
    res: Response,
  ): Promise<ApiResponseDto<LoginResponseDto>> {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      const errorResponse = BadRequestResponseDto.create(
        authMessages.loginFailed,
        'Unauthorized',
        HttpStatus.UNAUTHORIZED,
      );
      throw new HttpException(errorResponse, HttpStatus.UNAUTHORIZED);
    }
    const payload = { email: user.email, sub: user.id };
    // create access and refresh tokens
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign(payload, { expiresIn: '7d' });
    try {
      setTokenCookie(res, 'Authentication', accessToken);
      setTokenCookie(res, 'refresh_token', refreshToken);
    } catch (err) {
      // not critical for response, just log in service context
      // console.error('Failed to set cookies', err);
    }

    // return standardized response
    return createSuccessResponse(
      { user, token: accessToken, refreshToken },
      authMessages.loginSuccess,
      LoginResponseDto,
    );
  }

  async signup(
    signupDto: SignupDto,
    res: Response,
  ): Promise<ApiResponseDto<SignupResponseDto>> {
    const { email, phone } = signupDto;

    // ---- 1️⃣ Parallel check: Improve speed ----
    const [existingUser, existingMobile] = await Promise.all([
      this.usersService.findByEmail(email),
      this.usersService.findByPhone(phone),
    ]);

    // ---- 2️⃣ Immediately throw errors ----
    if (existingUser) {
      throw new HttpException(
        BadRequestResponseDto.create(
          commonMessages.emailAlreadyExists,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    if (existingMobile) {
      throw new HttpException(
        BadRequestResponseDto.create(
          commonMessages.phoneAlreadyExists,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    // ---- 3️⃣ Create user ----
    const user = await this.usersService.create(signupDto);

    // ---- 4️⃣ Detect environment ----
    const isDev = this.configService.get<string>('NODE_ENV') === 'development';

    // ---- 5️⃣ Generate OTP (dev = static, prod = random) ----
    const otp = isDev
      ? this.otpService.generateRandomOtp()
      : this.otpService.generateDevOtp();

    const otpExpiry = new Date(Date.now() + 5 * 60 * 1000);

    // Save OTP in storage
    await this.otpService.saveOtp(email, otp, otpExpiry);

    // ---- 6️⃣ Generate OTP session token ----
    const otpSessionToken = this.otpService.generateOtpSessionToken(
      user.id,
      user.email,
    );

    // ---- 7️⃣ Build response (NO ACCESS TOKEN HERE) ----
    const response: any = {
      user,
      otpSessionToken, // required for next step
    };

    if (isDev) {
      response.otp = otp; // only for local debugging
    }

    // ---- 8️⃣ Return standardized response ----
    return createSuccessResponse(
      response,
      authMessages.signupSuccess,
      SignupResponseDto,
    );
  }

  async verifyOtp(
    verifyOtpDto: VerifyOtpDto & { otpSessionToken: string },
    res: Response,
  ): Promise<ApiResponseDto<VerifyOtpResponseDto>> {
    const { email, otp, otpSessionToken } = verifyOtpDto;

    // --- 1️⃣ Verify OTP using your OtpService ---
    const { user, rawSessionId } = await this.otpService.verifyOtpSession(
      otpSessionToken,
      email,
      otp,
    );

    // --- 2️⃣ Create hashed sessionId & JWT payload ---
    const hashedSessionId = await bcrypt.hash(rawSessionId, 10);
    const payload = { sub: user.id, sessionId: rawSessionId };

    const { accessToken, refreshToken } = (
      await import('./utils/token.util')
    ).generateTokenPair(payload, this.jwtService, this.configService);

    // --- 3️⃣ Set cookies ---
    try {
      setTokenCookie(res, 'Authentication', accessToken);
      setTokenCookie(res, 'refresh_token', refreshToken);
    } catch (e) {}

    // --- 4️⃣ Save hashed session in DB ---
    await this.usersService.updateSessionId(user.id, hashedSessionId);

    // --- 5️⃣ Build successful DTO response ---
    return createSuccessResponse(
      {
        user,
        token: accessToken,
        refreshToken,
      },
      authMessages.verifyOTPSuccess,
      VerifyOtpResponseDto,
    );
  }

  async forgotPassword(
    forgotPasswordDto: ForgotPasswordDto,
  ): Promise<ApiResponseDto<ForgotPasswordResponseDto>> {
    // Your business logic here...
    const { email } = forgotPasswordDto;

    // ---- 1️⃣ Parallel check: Improve speed ----
    const [existingUser] = await Promise.all([
      this.usersService.findByEmail(email),
    ]);

    if (!existingUser) {
      throw new HttpException(
        BadRequestResponseDto.create(
          commonMessages.userNotFound,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }
    // 2️⃣ Read expiry time from .env
    const time = this.configService.get<string>('RESET_TOKEN_EXPIRES') || '15m';
    const resetToken = this.tokenService.generatePasswordResetToken(
      existingUser.id,
      existingUser.email,
      time,
    );

    // 4️⃣ Save token in DB
    await this.usersService.update(existingUser.id, {
      resetToken,
      resetTokenExpiry: new Date(Date.now() + this.convertExpiryToMs(time)),
    });

    const resetLink = `${this.configService.get('APP_URL')}/reset-password?token=${resetToken}`;

    // 5️⃣ Send reset email
    await this.mailService.sendForgotPasswordEmail(email, resetLink);

    return createSuccessResponse(
      existingUser,
      authMessages.passwordSentEmail,
      ForgotPasswordResponseDto,
    );
  }

  async resetPassword(
    resetPasswordDto: ResetPasswordInput,
  ): Promise<ApiResponseDto<ResetPasswordResponseDto>> {
    const { token, newPassword } = resetPasswordDto;
    if (!token) {
      throw new HttpException(
        BadRequestResponseDto.create(
          authMessages.errorMessage.resetTokenMissingInHeader,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    // 2️⃣ Find user by reset token
    const user = await this.usersService.findByResetToken(token);
    console.log({ user });

    if (!user) {
      throw new HttpException(
        BadRequestResponseDto.create(
          authMessages.errorMessage.tokenExpiredError,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    // 3️⃣ Check token expiry
    if (!user.resetTokenExpiry || user.resetTokenExpiry < new Date()) {
      throw new HttpException(
        BadRequestResponseDto.create(
          authMessages.errorMessage.resetTokenExpiredError,
          'Bad Request',
          HttpStatus.BAD_REQUEST,
        ),
        HttpStatus.BAD_REQUEST,
      );
    }

    // 4️⃣ Update password + clear token
    await this.usersService.update(user.id, {
      password: newPassword,
      resetToken: null,
      resetTokenExpiry: null,
    });

    return createSuccessResponse(
      {
        message: authMessages.passwordResetSuccess,
      },
      'Success',
      ResetPasswordResponseDto,
    );
  }

  async logout(response: Response): Promise<ApiResponseDto<LogoutResponseDto>> {
    clearTokenCookie(response, 'Authentication');
    clearTokenCookie(response, 'refresh_token');
    return createSuccessResponse(
      { message: authMessages.logoutSuccess },
      'success',
      LogoutResponseDto,
    );
  }
}
