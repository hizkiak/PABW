import { Transform } from 'class-transformer';
import {
  IsInt,
  IsNotEmpty,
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

export class CreateBookDto {
  @Transform(trim)
  @IsString({ message: 'Judul harus berupa teks' })
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @Transform(trim)
  @IsString({ message: 'Penulis harus berupa teks' })
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @MaxLength(100, { message: 'Penulis maksimal 100 karakter' })
  penulis;

  @Transform(trim)
  @IsString({ message: 'Penerbit harus berupa teks' })
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @MaxLength(100, { message: 'Penerbit maksimal 100 karakter' })
  penerbit;

  @Transform(toInt)
  @IsInt({ message: 'Tahun terbit wajib diisi dengan angka' })
  @Min(1900, { message: 'Tahun terbit minimal 1900' })
  @Max(CURRENT_YEAR, { message: `Tahun terbit maksimal ${CURRENT_YEAR}` })
  tahun_terbit;

  @Transform(toInt)
  @IsInt({ message: 'Stok wajib diisi dengan angka' })
  @Min(0, { message: 'Stok minimal 0' })
  stok;
}
