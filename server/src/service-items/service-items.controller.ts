import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { AuthGuard } from '../common/guards/auth.guard';
import { OptionalAuthGuard } from '../common/guards/optional-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { AuthUser } from '../common/types/auth-user';
import { CreateServiceItemDto } from './dto/create-service-item.dto';
import { UpdateServiceItemDto } from './dto/update-service-item.dto';
import { ServiceItemsService } from './service-items.service';

@ApiTags('Услуги')
@Controller('services')
export class ServiceItemsController {
  constructor(private readonly serviceItemsService: ServiceItemsService) {}

  @ApiOperation({ summary: 'Справочник услуг: активные, администратору — все' })
  @ApiBearerAuth()
  @UseGuards(OptionalAuthGuard)
  @Get()
  findAll(@CurrentUser() user?: AuthUser) {
    return this.serviceItemsService.findAll(user);
  }

  @ApiOperation({ summary: 'Создание услуги' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreateServiceItemDto) {
    return this.serviceItemsService.create(dto);
  }

  @ApiOperation({ summary: 'Изменение услуги' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  update(@Param('id', ParseIdPipe) id: number, @Body() dto: UpdateServiceItemDto) {
    return this.serviceItemsService.update(id, dto);
  }

  @ApiOperation({ summary: 'Удаление услуги, если она не использована в заказах' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id', ParseIdPipe) id: number) {
    return this.serviceItemsService.remove(id);
  }
}
