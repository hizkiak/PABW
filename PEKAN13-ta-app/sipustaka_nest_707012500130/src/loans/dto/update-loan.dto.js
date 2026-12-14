import { IsDateString, IsIn, IsOptional } from 'class-validator';

export class UpdateLoanDto {
  @IsIn(['Dikembalikan'], {
    message: 'Status hanya boleh diubah menjadi Dikembalikan',
  })
  status;

  @IsOptional()
  @IsDateString(
    {},
    { message: 'Format tanggal kembali tidak valid (YYYY-MM-DD)' },
  )
  tanggal_kembali;
}
