import {
  ConflictException,
  Dependencies,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { Book } from './book.entity';
import { Loan } from '../loans/loan.entity';
import { deleteStoredFile } from './upload.config';

@Injectable()
@Dependencies(getRepositoryToken(Book), getRepositoryToken(Loan), ConfigService)
export class BooksService {
  constructor(booksRepository, loansRepository, config) {
    this.booksRepository = booksRepository;
    this.loansRepository = loansRepository;
    this.config = config;
  }

  toResponse(book) {
    const appUrl = this.config.get('APP_URL') || 'http://localhost:3000';
    return {
      id: book.id,
      judul: book.judul,
      penulis: book.penulis,
      penerbit: book.penerbit,
      tahun_terbit: book.tahun_terbit,
      stok: book.stok,
      cover_name: book.cover_name,
      cover_url: book.cover_path
        ? `${appUrl}/api/books/${book.id}/cover`
        : null,
      created_at: book.created_at,
      updated_at: book.updated_at,
    };
  }

  async findEntity(id) {
    const book = await this.booksRepository.findOne({
      where: { id: Number(id) },
    });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    return book;
  }

  async findAll() {
    const books = await this.booksRepository.find({
      order: { created_at: 'DESC' },
    });
    return books.map((book) => this.toResponse(book));
  }

  async findOne(id) {
    return this.toResponse(await this.findEntity(id));
  }

  async create(data, file) {
    const book = await this.booksRepository.save(
      this.booksRepository.create({
        judul: data.judul,
        penulis: data.penulis,
        penerbit: data.penerbit,
        tahun_terbit: data.tahun_terbit,
        stok: data.stok,
        cover_name: file ? file.originalname : null,
        cover_path: file ? file.path : null,
      }),
    );
    return this.findOne(book.id);
  }

  async update(id, data, file) {
    let book;
    try {
      book = await this.findEntity(id);
    } catch (error) {
      deleteStoredFile(file?.path);
      throw error;
    }

    for (const key of [
      'judul',
      'penulis',
      'penerbit',
      'tahun_terbit',
      'stok',
    ]) {
      if (data[key] !== undefined) book[key] = data[key];
    }

    if (file) {
      deleteStoredFile(book.cover_path);
      book.cover_name = file.originalname;
      book.cover_path = file.path;
    } else if (data.remove_cover === '1') {
      deleteStoredFile(book.cover_path);
      book.cover_name = null;
      book.cover_path = null;
    }

    await this.booksRepository.save(book);
    return this.findOne(book.id);
  }

  async remove(id) {
    const book = await this.findEntity(id);

    const totalLoans = await this.loansRepository.count({
      where: { book_id: book.id },
    });
    if (totalLoans > 0) {
      throw new ConflictException(
        'Buku tidak dapat dihapus karena masih memiliki data peminjaman',
      );
    }

    deleteStoredFile(book.cover_path);
    await this.booksRepository.remove(book);
    return { message: 'Buku berhasil dihapus' };
  }

  async findCover(id) {
    const book = await this.findEntity(id);
    if (!book.cover_path || !existsSync(book.cover_path)) {
      throw new NotFoundException('Sampul buku tidak ditemukan');
    }
    return book;
  }
}
