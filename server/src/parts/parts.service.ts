import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { ForeignKeyConstraintError, Op } from 'sequelize';
import { toOffset, toPage } from '../common/dto/pagination.dto';
import { Role } from '../common/enums/role.enum';
import { AuthUser } from '../common/types/auth-user';
import { removeUpload, toUploadUrl } from '../common/utils/files';
import { Part } from '../models';
import { CreatePartDto } from './dto/create-part.dto';
import { PartsQueryDto } from './dto/parts-query.dto';
import { UpdatePartDto } from './dto/update-part.dto';

@Injectable()
export class PartsService {
  constructor(@InjectModel(Part) private readonly partModel: typeof Part) {}

  async findAll(query: PartsQueryDto, user?: AuthUser) {
    const { search, inStock, priceFrom, priceTo } = query;
    const where = {
      ...(user?.role !== Role.ADMIN && { is_active: true }),
      ...(inStock && { count: { [Op.gt]: 0 } }),
      ...((priceFrom !== undefined || priceTo !== undefined) && {
        price: {
          ...(priceFrom !== undefined && { [Op.gte]: priceFrom }),
          ...(priceTo !== undefined && { [Op.lte]: priceTo }),
        },
      }),
      ...(search && {
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { article: { [Op.iLike]: `%${search}%` } },
        ],
      }),
    };

    const { rows, count } = await this.partModel.findAndCountAll({
      where,
      order: [['name', 'ASC']],
      ...toOffset(query),
    });
    return toPage(rows, count, query);
  }

  async findOne(id: number, user?: AuthUser) {
    const part = await this.partModel.findByPk(id);
    if (!part || (!part.is_active && user?.role !== Role.ADMIN)) {
      throw new NotFoundException('Запчасть не найдена');
    }
    return part;
  }

  async create(dto: CreatePartDto) {
    const part = await this.partModel.create({ ...dto });
    return part.reload();
  }

  async update(id: number, dto: UpdatePartDto) {
    const part = await this.findById(id);
    await part.update(dto);
    return part.reload();
  }

  async setImage(id: number, file: Express.Multer.File) {
    const part = await this.partModel.findByPk(id);
    if (!part) {
      await removeUpload(toUploadUrl(file, 'parts'));
      throw new NotFoundException('Запчасть не найдена');
    }
    const oldImage = part.url_image;
    await part.update({ url_image: toUploadUrl(file, 'parts') });
    await removeUpload(oldImage);
    return part;
  }

  async remove(id: number) {
    const part = await this.findById(id);
    try {
      await part.destroy();
    } catch (error) {
      if (error instanceof ForeignKeyConstraintError) {
        throw new ConflictException(
          'Запчасть уже использована в заказах. Чтобы скрыть её, установите is_active = false',
        );
      }
      throw error;
    }
    await removeUpload(part.url_image);
  }

  private async findById(id: number) {
    const part = await this.partModel.findByPk(id);
    if (!part) {
      throw new NotFoundException('Запчасть не найдена');
    }
    return part;
  }
}
