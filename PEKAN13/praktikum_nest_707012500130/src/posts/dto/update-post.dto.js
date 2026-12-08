import { Transform } from 'class-transformer';
import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);

export class UpdatePostDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  title;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Isi artikel harus berupa teks' })
  @IsNotEmpty({ message: 'Isi artikel wajib diisi' })
  content;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  @IsOptional()
  @IsIn(['0', '1'])
  remove_file;
}
