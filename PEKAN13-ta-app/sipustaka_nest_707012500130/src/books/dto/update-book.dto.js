import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

const trim = ({ value }) => (typeof value === 'string' ? value.trim() : value);
const toInt = ({ value }) =>
  value === '' || value === null || value === undefined
    ? undefined
    : Number(value);

const CURRENT_YEAR = new Date().getFullYear();

export class UpdateBookDto {
  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(100, { message: 'Penulis maksimal 100 karakter' })
  penulis;

  @IsOptional()
  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(100, { message: 'Penerbit maksimal 100 karakter' })
  penerbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Tahun terbit harus berupa angka' })
  @Min(1900, { message: 'Tahun terbit minimal 1900' })
  @Max(CURRENT_YEAR, { message: `Tahun terbit maksimal ${CURRENT_YEAR}` })
  tahun_terbit;

  @IsOptional()
  @Transform(toInt)
  @IsInt({ message: 'Stok harus berupa angka' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;

  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  @IsOptional()
  @IsIn(['0', '1'])
  remove_cover;
}
