import { IsNotEmpty, IsString, Length } from 'class-validator';

export class ChangePasswordDto {
  @IsString({ message: 'Текущий пароль должен быть строкой' })
  @IsNotEmpty({ message: 'Введите текущий пароль' })
  currentPassword!: string;

  @IsString({ message: 'Новый пароль должен быть строкой' })
  @Length(6, 72, { message: 'Новый пароль должен содержать от 6 до 72 символов' })
  newPassword!: string;
}
