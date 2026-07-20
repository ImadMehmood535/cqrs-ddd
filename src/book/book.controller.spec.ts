import { Test, TestingModule } from '@nestjs/testing';
import { BookController } from './book.controller';
import { BooksService } from './book.service';

describe('BookController', () => {
  let controller: BookController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BookController],
      providers: [
        {
          provide: BooksService,
          useValue: {
            createBook: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            deleteBook: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<BookController>(BookController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
