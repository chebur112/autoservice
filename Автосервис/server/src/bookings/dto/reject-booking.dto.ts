import { IsString, Length } from 'class-validator';

export class RejectBookingDto {
  @IsString({ message: 'Причина отказа должна быть строкой' })
  @Length(1, 255, { message: 'Укажите причину отказа (до 255 символов)' })
  reason!: string;
}
