import { IsOptional, IsString, Length, Matches, MaxLength } from 'class-validator';

export class CreateClientDto {
  @IsString({ message: 'Логин должен быть строкой' })
  @Length(3, 50, { message: 'Логин должен содержать от 3 до 50 символов' })
  @Matches(/^[a-zA-Z0-9_.-]+$/, {
    message: 'Логин может содержать только латинские буквы, цифры и символы _ . -',
  })
  username!: string;

  @IsString({ message: 'Пароль должен быть строкой' })
  @Length(6, 72, { message: 'Пароль должен содержать от 6 до 72 символов' })
  password!: string;

  @IsString({ message: 'Имя должно быть строкой' })
  @Length(1, 30, { message: 'Имя должно содержать от 1 до 30 символов' })
  firstname!: string;

  @IsString({ message: 'Фамилия должна быть строкой' })
  @Length(1, 30, { message: 'Фамилия должна содержать от 1 до 30 символов' })
  lastname!: string;

  @IsOptional()
  @IsString({ message: 'Отчество должно быть строкой' })
  @MaxLength(30, { message: 'Отчество должно быть не длиннее 30 символов' })
  middlename?: string;

  @Matches(/^\+?\d{10,15}$/, {
    message: 'Телефон должен содержать от 10 до 15 цифр, в начале допускается +',
  })
  phone!: string;
}
