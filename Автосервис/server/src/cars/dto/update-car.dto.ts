import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateCarDto } from './create-car.dto';

export class UpdateCarDto extends PartialType(OmitType(CreateCarDto, ['userId'] as const), {
  skipNullProperties: false,
}) {}
