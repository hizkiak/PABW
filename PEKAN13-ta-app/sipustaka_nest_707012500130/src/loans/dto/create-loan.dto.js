import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsOptional } from 'class-validator';

export class CreateLoanDto {
  @Transform(({ value }) =>
    value === '' || value === null || value === undefined
      ? undefined
      : Number(value),
  )
  @IsInt({ message: 'Buku wajib dipilih' })
  book_id;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'Format tanggal pinjam tidak valid (YYYY-MM-DD)' },
  )
  tanggal_pinjam;
}
