import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { Repository } from 'typeorm';
import { ProductosService } from './productos.service';
import { Producto } from './entities/producto.entity';

// Helper to create a typed mock for TypeORM Repository
function createRepositoryMock() {
  return {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOneBy: jest.fn(),
    softDelete: jest.fn(),
  } as unknown as jest.Mocked<Repository<Producto>>;
}

describe('ProductosService', () => {
  let service: ProductosService;
  let repo: jest.Mocked<Repository<Producto>>;

  beforeEach(async () => {
    repo = createRepositoryMock();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductosService,
        {
          provide: getRepositoryToken(Producto),
          useValue: repo,
        },
      ],
    }).compile();

    service = module.get<ProductosService>(ProductosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('creates and saves a product', async () => {
      const dto = { nombre: 'Laptop', descripcion: '14"', precio: 999.99, stock: 10 } as any;
      const entity = { id: 1, ...dto } as Producto;
      (repo.create as any).mockReturnValue(entity);
      (repo.save as any).mockResolvedValue(entity);

      await expect(service.create(dto)).resolves.toEqual(entity);
      expect(repo.create).toHaveBeenCalledWith(dto);
      expect(repo.save).toHaveBeenCalledWith(entity);
    });

    it('throws BadRequestException when save fails', async () => {
      const dto = { nombre: 'Laptop' } as any;
      (repo.create as any).mockReturnValue(dto);
      (repo.save as any).mockRejectedValue(new Error('db error'));

      await expect(service.create(dto)).rejects.toBeInstanceOf(BadRequestException);
    });
  });

  describe('findAll', () => {
    it('returns all products', async () => {
      const items = [{ id: 1 } as Producto, { id: 2 } as Producto];
      (repo.find as any).mockResolvedValue(items);
      await expect(service.findAll()).resolves.toEqual(items);
    });
  });

  describe('findOne', () => {
    it('returns a product by id', async () => {
      const item = { id: 1 } as Producto;
      (repo.findOneBy as any).mockResolvedValue(item);
      await expect(service.findOne(1)).resolves.toEqual(item);
      expect(repo.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('throws NotFoundException if not found', async () => {
      (repo.findOneBy as any).mockResolvedValue(null);
      await expect(service.findOne(123)).rejects.toBeInstanceOf(NotFoundException);
    });
  });

  describe('update', () => {
    it('merges dto and saves', async () => {
      const existing = { id: 1, nombre: 'A' } as any;
      const updated = { id: 1, nombre: 'B' } as any;
      (repo.findOneBy as any).mockResolvedValue(existing);
      (repo.save as any).mockImplementation(async (p: any) => p);

      await expect(service.update(1, { nombre: 'B' } as any)).resolves.toEqual(updated);
      expect(repo.save).toHaveBeenCalledWith(updated);
    });
  });

  describe('remove', () => {
    it('soft deletes after ensuring existence', async () => {
      (repo.findOneBy as any).mockResolvedValue({ id: 7 } as any);
      (repo.softDelete as any).mockResolvedValue(undefined);

      await expect(service.remove(7)).resolves.toBeUndefined();
      expect(repo.softDelete).toHaveBeenCalledWith(7);
    });
  });
});
