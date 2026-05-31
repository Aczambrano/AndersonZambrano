import { TestBed } from '@angular/core/testing';
import { HttpClientTestingModule, HttpTestingController } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { Product } from '../models/product.model';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;
  const dummyProducts: Product[] = [
    {
      id: 'trj-crd',
      name: 'Tarjeta de Crédito',
      description: 'Tarjeta de consumo bancaria',
      logo: 'logo.png',
      date_release: '2026-05-30',
      date_revision: '2027-05-30'
    }
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ProductService]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  describe('getProducts', () => {
    it('should return mapped array of products', () => {
      service.getProducts().subscribe(products => {
        expect(products.length).toBe(1);
        expect(products).toEqual(dummyProducts);
      });

      const req = httpMock.expectOne('http://localhost:3002/bp/products');
      expect(req.request.method).toBe('GET');
      req.flush({ data: dummyProducts });
    });

    it('should return empty array on null data', () => {
      service.getProducts().subscribe(products => {
        expect(products.length).toBe(0);
      });

      const req = httpMock.expectOne('http://localhost:3002/bp/products');
      req.flush({ data: null });
    });
  });

  describe('createProduct', () => {
    it('should post product data', () => {
      service.createProduct(dummyProducts[0]).subscribe(product => {
        expect(product).toEqual(dummyProducts[0]);
      });

      const req = httpMock.expectOne('http://localhost:3002/bp/products');
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual(dummyProducts[0]);
      req.flush(dummyProducts[0]);
    });
  });

  describe('updateProduct', () => {
    it('should put product data', () => {
      service.updateProduct('trj-crd', dummyProducts[0]).subscribe(product => {
        expect(product).toEqual(dummyProducts[0]);
      });

      const req = httpMock.expectOne('http://localhost:3002/bp/products/trj-crd');
      expect(req.request.method).toBe('PUT');
      expect(req.request.body).toEqual(dummyProducts[0]);
      req.flush(dummyProducts[0]);
    });
  });

  describe('deleteProduct', () => {
    it('should delete product data', () => {
      service.deleteProduct('trj-crd').subscribe(res => {
        expect(res).toBeTruthy();
      });

      const req = httpMock.expectOne('http://localhost:3002/bp/products/trj-crd');
      expect(req.request.method).toBe('DELETE');
      req.flush({ success: true });
    });
  });

  describe('checkIdExists', () => {
    it('should return true if ID exists', () => {
      service.checkIdExists('trj-crd').subscribe(exists => {
        expect(exists).toBeTrue();
      });

      const req = httpMock.expectOne('http://localhost:3002/bp/products/verification/trj-crd');
      expect(req.request.method).toBe('GET');
      req.flush(true);
    });

    it('should return false if ID does not exist', () => {
      service.checkIdExists('non-existent').subscribe(exists => {
        expect(exists).toBeFalse();
      });

      const req = httpMock.expectOne('http://localhost:3002/bp/products/verification/non-existent');
      expect(req.request.method).toBe('GET');
      req.flush(false);
    });
  });
});
