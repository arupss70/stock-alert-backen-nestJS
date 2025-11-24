import { createParamDecorator, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { User } from '../../users/entities/user.entity';

/**
 * Custom decorator to extract the authenticated user from the request.
 * Can be used with optional property selection.
 * 
 * @example
 * // Get entire user object
 * @GetUser() user: User
 * 
 * @example
 * // Get specific user property
 * @GetUser('email') userEmail: string
 */
export const GetUser = createParamDecorator(
  (data: keyof User | undefined, ctx: ExecutionContext): User | undefined => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new UnauthorizedException('User not found in request');
    }

    // If a specific property is requested, return only that property
    if (data) {
      return user[data];
    }

    return user;
  },
);