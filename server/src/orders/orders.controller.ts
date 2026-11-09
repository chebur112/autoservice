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
import { ChangeStatusDto } from './dto/change-status.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { OrdersQueryDto } from './dto/orders-query.dto';
import { OrdersService } from './orders.service';

@ApiTags('Заказ-наряды')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @ApiOperation({ summary: 'Список заказов: клиенту — свои, мастеру — назначенные. Фильтры и пагинация' })
  @Get()
  findAll(@Query() query: OrdersQueryDto, @CurrentUser() user: AuthUser) {
    return this.ordersService.findAll(query, user);
  }

  @ApiOperation({ summary: 'Заказ с автомобилем, клиентом, позициями, фото и историей' })
  @Get(':id')
  findOne(@Param('id', ParseIdPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.ordersService.findOne(id, user);
  }

  @ApiOperation({ summary: 'Создание заказа из подтверждённой заявки или без неё' })
  @Roles(Role.RECEPTIONIST, Role.ADMIN)
  @Post()
  create(@Body() dto: CreateOrderDto, @CurrentUser() user: AuthUser) {
    return this.ordersService.create(dto, user);
  }

  @ApiOperation({ summary: 'Смена статуса заказа по правилам переходов' })
  @Patch(':id/status')
  changeStatus(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: ChangeStatusDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ordersService.changeStatus(id, dto, user);
  }

  @ApiOperation({ summary: 'Удаление отменённого заказа' })
  @Roles(Role.ADMIN)
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id', ParseIdPipe) id: number) {
    return this.ordersService.remove(id);
  }
}
