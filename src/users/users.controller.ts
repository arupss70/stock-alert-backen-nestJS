// src/modules/users/users.controller.ts
import { Controller, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { UserResponseDto } from './dto/output/user-response.dto';
import { ApiTags } from '@nestjs/swagger';
import { ApiCommonResponse } from '../common/decorators/api-common-response.decorator';
import { createSuccessResponse } from '../utils/response.util';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiCommonResponse(UserResponseDto)
  async findAll() {
    const users = await this.usersService.findAll();
    return createSuccessResponse(users, 'Users retrieved successfully', UserResponseDto);
  }
}
