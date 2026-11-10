import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { AuthUser } from '../common/types/auth-user';
import { CreateClientDto } from './dto/create-client.dto';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateClientDto } from './dto/update-client.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { UsersQueryDto } from './dto/users-query.dto';
import { UsersService } from './users.service';

@ApiTags('Пользователи')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiOperation({ summary: 'Список пользователей с фильтром по роли, поиском и пагинацией' })
  @Roles(Role.RECEPTIONIST, Role.ADMIN)
  @Get()
  findAll(@Query() query: UsersQueryDto, @CurrentUser() user: AuthUser) {
    return this.usersService.findAll(query, user);
  }

  @ApiOperation({ summary: 'Создание пользователя с любой ролью' })
  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreateUserDto) {
    const { role, ...data } = dto;
    return this.usersService.create(data, role);
  }

  @ApiOperation({ summary: 'Регистрация клиента приёмщиком' })
  @Roles(Role.RECEPTIONIST, Role.ADMIN)
  @Post('clients')
  createClient(@Body() dto: CreateClientDto) {
    return this.usersService.create(dto, Role.CLIENT);
  }

  @ApiOperation({ summary: 'Изменение данных клиента приёмщиком' })
  @Roles(Role.RECEPTIONIST, Role.ADMIN)
  @Patch('clients/:id')
  updateClient(@Param('id', ParseIdPipe) id: number, @Body() dto: UpdateClientDto) {
    return this.usersService.updateClient(id, dto);
  }

  @ApiOperation({ summary: 'Изменение пользователя, в том числе роли' })
  @Roles(Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateUserDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.usersService.update(id, dto, user);
  }

  @ApiOperation({ summary: 'Удаление пользователя' })
  @Roles(Role.ADMIN)
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id', ParseIdPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.usersService.remove(id, user);
  }
}
