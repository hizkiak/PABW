import {
  ConflictException,
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Book } from '../books/book.entity';
import { Loan } from './loan.entity';

const BORROWED = 'Dipinjam';
const RETURNED = 'Dikembalikan';

function today() {
  return new Date().toLocaleDateString('en-CA');
}

function onlyDate(value) {
  return typeof value === 'string' ? value.slice(0, 10) : value;
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book), ConfigService)
export class LoansService {
  constructor(loansRepository, booksRepository, config) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
    this.config = config;
  }

  toResponse(loan) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: loan.id,
      user_id: loan.user_id,
      book_id: loan.book_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      tanggal_kembali: loan.tanggal_kembali,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book
        ? {
            id: loan.book.id,
            judul: loan.book.judul,
            penulis: loan.book.penulis,
            cover_url: loan.book.cover_path
              ? `${appUrl}/api/books/${loan.book.id}/cover`
              : null,
            updated_at: loan.book.updated_at,
          }
        : null,
    };
  }

  async findEntity(id) {
    const loan = await this.loansRepository.findOne({
      where: { id: Number(id) },
      relations: { book: true },
    });
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    return loan;
  }

  async findOwned(id, userId) {
    const loan = await this.findEntity(id);
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk peminjaman ini',
      );
    }
    return loan;
  }

  async findMine(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    return this.toResponse(await this.findOwned(id, userId));
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({
      where: { id: data.book_id },
    });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');

    const active = await this.loansRepository.findOne({
      where: { user_id: Number(userId), book_id: book.id, status: BORROWED },
    });
    if (active) throw new ConflictException('Buku ini masih Anda pinjam');

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        user_id: Number(userId),
        book_id: book.id,
        tanggal_pinjam: onlyDate(data.tanggal_pinjam) || today(),
        tanggal_kembali: null,
        status: BORROWED,
      }),
    );
    return this.toResponse(await this.findEntity(loan.id));
  }

  async update(id, data, userId) {
    const loan = await this.findOwned(id, userId);
    if (loan.status === RETURNED) {
      throw new ConflictException('Buku ini sudah dikembalikan');
    }
    loan.status = RETURNED;
    loan.tanggal_kembali = onlyDate(data.tanggal_kembali) || today();
    await this.loansRepository.save(loan);
    return this.toResponse(await this.findEntity(loan.id));
  }

  async remove(id, userId) {
    const loan = await this.findOwned(id, userId);
    await this.loansRepository.remove(loan);
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
