import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

export function generateTokenPair(
  payload: any,
  jwtService: JwtService,
  configService: ConfigService,
) {
  const accessSecret = configService.get<string>('JWT_SECRET') || 'default_access_secret';
  const refreshSecret = configService.get<string>('JWT_REFRESH_SECRET') || accessSecret;

  const accessToken = jwtService.sign(payload, { secret: accessSecret, expiresIn: configService.get('JWT_ACCESS_EXPIRES_IN') || '24h' });
  const refreshToken = jwtService.sign(payload, { secret: refreshSecret, expiresIn: configService.get('JWT_REFRESH_EXPIRES_IN') || '7d' });

  return { accessToken, refreshToken };
}
