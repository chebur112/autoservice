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
import { OptionalAuthGuard } from '../common/guards/optional-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { ParseIdPipe } from '../common/pipes/parse-id.pipe';
import { AuthUser } from '../common/types/auth-user';
import { imageUpload } from '../common/utils/files';
import { CreatePartDto } from './dto/create-part.dto';
import { PartsQueryDto } from './dto/parts-query.dto';
import { UpdatePartDto } from './dto/update-part.dto';
import { PartsService } from './parts.service';

@ApiTags('Запчасти')
@Controller('parts')
export class PartsController {
  constructor(private readonly partsService: PartsService) {}

  @ApiOperation({ summary: 'Каталог: поиск, фильтры по наличию и цене, пагинация' })
  @ApiBearerAuth()
  @UseGuards(OptionalAuthGuard)
  @Get()
  findAll(@Query() query: PartsQueryDto, @CurrentUser() user?: AuthUser) {
    return this.partsService.findAll(query, user);
  }

  @ApiOperation({ summary: 'Запчасть по id' })
  @ApiBearerAuth()
  @UseGuards(OptionalAuthGuard)
  @Get(':id')
  findOne(@Param('id', ParseIdPipe) id: number, @CurrentUser() user?: AuthUser) {
    return this.partsService.findOne(id, user);
  }

  @ApiOperation({ summary: 'Создание запчасти' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  create(@Body() dto: CreatePartDto) {
    return this.partsService.create(dto);
  }

  @ApiOperation({ summary: 'Изменение запчасти' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Patch(':id')
  update(@Param('id', ParseIdPipe) id: number, @Body() dto: UpdatePartDto) {
    return this.partsService.update(id, dto);
  }

  @ApiOperation({ summary: 'Загрузка фото запчасти (JPEG, PNG, WebP до 5 МБ)' })
  @ApiBearerAuth()
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: { type: 'object', properties: { image: { type: 'string', format: 'binary' } } },
  })
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @UseInterceptors(FileInterceptor('image', imageUpload('parts')))
  @Post(':id/image')
  uploadImage(@Param('id', ParseIdPipe) id: number, @UploadedFile() file?: Express.Multer.File) {
    if (!file) {
      throw new BadRequestException('Передайте файл в поле image');
    }
    return this.partsService.setImage(id, file);
  }

  @ApiOperation({ summary: 'Удаление запчасти, если она не использована в заказах' })
  @ApiBearerAuth()
  @UseGuards(AuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @HttpCode(204)
  @Delete(':id')
  remove(@Param('id', ParseIdPipe) id: number) {
    return this.partsService.remove(id);
  }
}
