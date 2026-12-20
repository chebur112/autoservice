import { OmitType, PartialType } from '@nestjs/swagger';
import { CreateClientDto } from '../../users/dto/create-client.dto';

export class UpdateProfileDto extends PartialType(
  OmitType(CreateClientDto, ['username', 'password'] as const),
) {}
