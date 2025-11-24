import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { randomBytes } from 'crypto';
import { User } from '../users/entities/user.entity';

interface OtpEntry {
  code: string;
  expiresAt: number;
}

@Injectable()
export class OtpService {
  private store = new Map<string, OtpEntry>(); // In-memory storage for OTPs

  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private usersService: UsersService, // Inject UsersService for user lookup
  ) {}

  /**
   * Generates a static OTP for development environments.
   */
  generateDevOtp(): string {
    return '123456';
  }

  /**
   * Generates a random 6-digit OTP for production environments.
   */
  generateRandomOtp(): string {
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  /**
   * Generates an OTP session token with user ID and email.
   * @param userId - User ID to include in the JWT payload.
   * @param email - User email to include in the JWT payload.
   */
  generateOtpSessionToken(userId: string, email: string): string {
    return this.jwtService.sign(
      { sub: userId, email },
      {
        secret:
          this.configService.get<string>('JWT_OTP_SECRET') ||
          this.configService.get<string>('JWT_SECRET'),
        expiresIn: '15m', // OTP session valid for 15 minutes
      },
    );
  }

  /**
   * Generates and stores an OTP with an expiry time.
   * @param email - User email associated with the OTP.
   * @param ttlSeconds - Time-to-live in seconds (default: 300s = 5 minutes).
   */
  generateOtp(email: string, ttlSeconds = 300): string {
    const code = this.generateRandomOtp();
    const expiresAt = Date.now() + ttlSeconds * 1000;
    this.store.set(email, { code, expiresAt });
    return code;
  }

  /**
   * Verifies an OTP against stored value and checks expiry.
   * @param email - User email associated with the OTP.
   * @param code - OTP to verify.
   */
  verifyOtp(email: string, code: string): boolean {
    const entry = this.store.get(email);
    if (!entry) return false;

    if (entry.expiresAt < Date.now()) {
      this.store.delete(email);
      return false;
    }

    const valid = entry.code === code;
    if (valid) this.store.delete(email);
    return valid;
  }

  /**
   * Saves a static OTP (e.g., for development) with an expiry.
   * @param email - User email associated with the OTP.
   * @param otp - Static OTP to save.
   * @param expiry - Expiry date/time for the OTP.
   */
  async saveOtp(email: string, otp: string, expiry: Date): Promise<void> {
    this.store.set(email, { code: otp, expiresAt: expiry.getTime() });
  }

  /**
   * Verifies OTP session token, email, and OTP.
   * Returns user and raw session ID if valid.
   * @param otpSessionToken - JWT session token.
   * @param email - User email.
   * @param otp - OTP to verify.
   */
  async verifyOtpSession(
    otpSessionToken: string,
    email: string,
    otp: string,
  ): Promise<{ user: User; rawSessionId: string }> {
    // Verify OTP session token
    let decoded: any;
    try {
      decoded = this.jwtService.verify<any>(otpSessionToken, {
        secret:
          this.configService.get<string>('JWT_OTP_SECRET') ||
          this.configService.get<string>('JWT_SECRET'),
      });
    } catch {
      throw new Error('Invalid or expired OTP session token');
    }

    // Verify email matches
    if (decoded.email && decoded.email !== email) {
      throw new Error('Email mismatch');
    }

    // Fetch user
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new Error('User not found');
    }

    // Validate OTP
    const isValidOtp = this.verifyOtp(email, otp);
    if (!isValidOtp) {
      throw new Error('Invalid or expired OTP');
    }

    // Generate raw session ID
    const rawSessionId = randomBytes(16).toString('hex');
    return { user, rawSessionId };
  }
}