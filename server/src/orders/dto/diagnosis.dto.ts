import { IsString, MaxLength } from 'class-validator';

export class DiagnosisDto {
  @IsString({ message: 'Заключение должно быть строкой' })
  @MaxLength(2000, { message: 'Заключение должно быть не длиннее 2000 символов' })
  diagnosis!: string;
}
