import { Body, Controller, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { AuthUser } from '../common/types/auth-user';
import { BookingsService } from './bookings.service';
import { BookingsQueryDto } from './dto/bookings-query.dto';
import { CreateBookingDto } from './dto/create-booking.dto';
import { RejectBookingDto } from './dto/reject-booking.dto';

@ApiTags('Заявки')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  @ApiOperation({ summary: 'Свои заявки; приёмщику и администратору — все. Фильтры по статусу и датам' })
  @Get()
  findAll(@Query() query: BookingsQueryDto, @CurrentUser() user: AuthUser) {
    return this.bookingsService.findAll(query, user);
  }

  @ApiOperation({ summary: 'Создание заявки клиентом' })
  @Roles(Role.CLIENT)
  @Post()
  create(@Body() dto: CreateBookingDto, @CurrentUser() user: AuthUser) {
    return this.bookingsService.create(dto, user);
  }

  @ApiOperation({ summary: 'Отмена заявки клиентом, пока она в статусе pending' })
  @Roles(Role.CLIENT)
  @Patch(':id/cancel')
  cancel(@Param('id', ParseIdPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.bookingsService.cancel(id, user);
  }

  @ApiOperation({ summary: 'Подтверждение заявки' })
  @Roles(Role.RECEPTIONIST, Role.ADMIN)
  @Patch(':id/confirm')
  confirm(@Param('id', ParseIdPipe) id: number) {
    return this.bookingsService.confirm(id);
  }

  @ApiOperation({ summary: 'Отклонение заявки с причиной' })
  @Roles(Role.RECEPTIONIST, Role.ADMIN)
  @Patch(':id/reject')
  reject(@Param('id', ParseIdPipe) id: number, @Body() dto: RejectBookingDto) {
    return this.bookingsService.reject(id, dto.reason);
  }
}
