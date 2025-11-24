import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class TokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  generatePasswordResetToken(
    userId: string,
    email: string,
    time: string | any,
  ): string {
    // Make sure `time` is ALWAYS string
    const expiresIn = time || '15m';
    return this.jwtService.sign(
      { sub: userId, email },
      {
        secret:
          this.configService.get<string>('JWT_RESET_SECRET') ||
          this.configService.get<string>('JWT_SECRET'),

        // 🔥 FIX: Cast to any to satisfy incorrect Nest JWT types
        expiresIn,
      },
    );
  }
}
