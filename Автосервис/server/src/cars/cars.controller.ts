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
import { CarsService } from './cars.service';
import { CarsQueryDto } from './dto/cars-query.dto';
import { CreateCarDto } from './dto/create-car.dto';
import { UpdateCarDto } from './dto/update-car.dto';

@ApiTags('Автомобили')
@ApiBearerAuth()
@UseGuards(AuthGuard, RolesGuard)
@Controller('cars')
export class CarsController {
  constructor(private readonly carsService: CarsService) {}

  @ApiOperation({ summary: 'Свои автомобили; приёмщику и администратору — все' })
  @Get()
  findAll(@Query() query: CarsQueryDto, @CurrentUser() user: AuthUser) {
    return this.carsService.findAll(query, user);
  }

  @ApiOperation({ summary: 'Добавление автомобиля' })
  @Roles(Role.CLIENT, Role.RECEPTIONIST, Role.ADMIN)
  @Post()
  create(@Body() dto: CreateCarDto, @CurrentUser() user: AuthUser) {
    return this.carsService.create(dto, user);
  }

  @ApiOperation({ summary: 'Изменение автомобиля' })
  @Roles(Role.CLIENT, Role.RECEPTIONIST, Role.ADMIN)
  @Patch(':id')
  update(
    @Param('id', ParseIdPipe) id: number,
    @Body() dto: UpdateCarDto,
    @CurrentUser() user: AuthUser,
  ) {
    return this.carsService.update(id, dto, user);
  }

  @ApiOperation({ summary: 'Удаление автомобиля' })
  @Roles(Role.CLIENT, Role.ADMIN)
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id', ParseIdPipe) id: number, @CurrentUser() user: AuthUser) {
    return this.carsService.remove(id, user);
  }
}
