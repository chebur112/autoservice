import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { AuthGuard } from '../common/guards/auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { AuthUser } from '../common/types/auth-user';
import { imageUpload } from '../common/utils/files';
import { AddPartDto, AddServiceDto } from './dto/add-item.dto';
import { ChangeStatusDto } from './dto/change-status.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { DiagnosisDto } from './dto/diagnosis.dto';
import { OrdersQueryDto } from './dto/orders-query.dto';
import { OrderItemsService } from './order-items.service';
import { OrdersService } from './orders.service';

@ApiTags('Заказ-наряды')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('orders')
export class OrdersController {
  constructor(
    private readonly ordersService: OrdersService,
    private readonly orderItemsService: OrderItemsService,
  ) {}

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

  @ApiOperation({ summary: 'Заключение мастера по диагностике (только в статусе diagnostics)' })
  @Roles(Role.MASTER, Role.RECEPTIONIST, Role.ADMIN)
  @Patch(':id/diagnosis')
  setDiagnosis(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: DiagnosisDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.ordersService.setDiagnosis(id, dto.diagnosis, user);
  }

  @ApiOperation({ summary: 'Добавление услуги в заказ (только в статусе diagnostics)' })
  @Roles(Role.MASTER, Role.RECEPTIONIST, Role.ADMIN)
  @Post(':id/services')
  addService(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: AddServiceDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orderItemsService.addService(id, dto, user);
  }

  @ApiOperation({ summary: 'Удаление услуги из заказа' })
  @Roles(Role.MASTER, Role.RECEPTIONIST, Role.ADMIN)
  @Delete(':id/services/:itemId')
  removeService(
    @Param('id', ParseIdPipe) id: number,
    @Param('itemId', ParseIdPipe) itemId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orderItemsService.removeService(id, itemId, user);
  }

  @ApiOperation({ summary: 'Добавление запчасти в заказ со списанием остатка' })
  @Roles(Role.MASTER, Role.RECEPTIONIST, Role.ADMIN)
  @Post(':id/parts')
  addPart(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: AddPartDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orderItemsService.addPart(id, dto, user);
  }

  @ApiOperation({ summary: 'Удаление запчасти из заказа с возвратом на склад' })
  @Roles(Role.MASTER, Role.RECEPTIONIST, Role.ADMIN)
  @Delete(':id/parts/:itemId')
  removePart(
    @Param('id', ParseIdPipe) id: number,
    @Param('itemId', ParseIdPipe) itemId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orderItemsService.removePart(id, itemId, user);
  }

  @ApiOperation({ summary: 'Загрузка фото повреждения мастером (JPEG, PNG, WebP до 5 МБ)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { photo: { type: 'string', format: 'binary' } } },
  })
  @Roles(Role.MASTER)
  @UseInterceptors(FileInterceptor('photo', imageUpload('orders')))
  @Post(':id/photos')
  addPhoto(
    @Param('id', ParseIdPipe) id: number,
    @CurrentUser() user: AuthUser,
    @UploadedFile() file?: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException('Передайте файл в поле photo');
    }
    return this.orderItemsService.addPhoto(id, file, user);
  }

  @ApiOperation({ summary: 'Удаление фото повреждения' })
  @Roles(Role.MASTER, Role.RECEPTIONIST, Role.ADMIN)
  @HttpCode(204)
  @Delete(':id/photos/:photoId')
  removePhoto(
    @Param('id', ParseIdPipe) id: number,
    @Param('photoId', ParseIdPipe) photoId: number,
    @CurrentUser() user: AuthUser,
  ) {
    return this.orderItemsService.removePhoto(id, photoId, user);
  }

  @ApiOperation({ summary: 'Удаление отменённого заказа' })
  @Roles(Role.ADMIN)
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id', ParseIdPipe) id: number) {
    return this.ordersService.remove(id);
  }
}
