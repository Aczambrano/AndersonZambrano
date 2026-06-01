import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProductFormComponent } from './product-form.component';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';

describe('ProductFormComponent', () => {
  let component: ProductFormComponent;
  let fixture: ComponentFixture<ProductFormComponent>;
  let mockProductService: jasmine.SpyObj<ProductService>;
  let router: Router;
  let route: ActivatedRoute;

  const dummyProducts: Product[] = [
    {
      id: 'trj-crd',
      name: 'Tarjeta de Crédito',
      description: 'Tarjeta de consumo bancaria',
      logo: 'logo.png',
      date_release: '2026-12-01',
      date_revision: '2027-12-01'
    }
  ];

  beforeEach(async () => {
    mockProductService = jasmine.createSpyObj('ProductService', ['getProducts', 'createProduct', 'updateProduct', 'checkIdExists']);
    mockProductService.getProducts.and.returnValue(of(dummyProducts));
    mockProductService.checkIdExists.and.returnValue(of(false));

    await TestBed.configureTestingModule({
      declarations: [ ProductFormComponent ],
      imports: [ ReactiveFormsModule, RouterTestingModule ],
      providers: [
        { provide: ProductService, useValue: mockProductService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    route = TestBed.inject(ActivatedRoute);
  });

  it('should create', () => {
    fixture.detectChanges();
    expect(component).toBeTruthy();
  });

  describe('Create Mode', () => {
    beforeEach(() => {
      fixture.detectChanges();
    });

    it('should initialize form fields with empty values', () => {
      expect(component.productForm.get('id')?.value).toBe('');
      expect(component.productForm.get('name')?.value).toBe('');
      expect(component.productForm.get('description')?.value).toBe('');
      expect(component.productForm.get('logo')?.value).toBe('');
      expect(component.productForm.get('date_release')?.value).toBe('');
      expect(component.productForm.get('date_revision')?.value).toBe('');
    });

    it('should validate required fields', () => {
      const form = component.productForm;
      expect(form.valid).toBeFalse();

      form.get('id')?.setValue('trj');
      form.get('name')?.setValue('Tarjeta Gold');
      form.get('description')?.setValue('Tarjeta de crédito con muchos beneficios');
      form.get('logo')?.setValue('logo.png');

      // Set release date to a future date
      form.get('date_release')?.setValue('2026-12-01');
      fixture.detectChanges();

      // Revision date should automatically be calculated and make the form valid
      expect(form.get('date_revision')?.value).toBe('2027-12-01');
      expect(form.valid).toBeTrue();
    });

    it('should automatically calculate revision date when release date changes', () => {
      component.productForm.get('date_release')?.setValue('2026-12-01');
      expect(component.productForm.get('date_revision')?.value).toBe('2027-12-01');

      component.productForm.get('date_release')?.setValue('');
      expect(component.productForm.get('date_revision')?.value).toBe('');
    });

    it('should call createProduct on submit when form is valid', () => {
      const navigateSpy = spyOn(router, 'navigate');
      mockProductService.createProduct.and.returnValue(of(dummyProducts[0]));

      component.productForm.setValue({
        id: 'trj-crd',
        name: 'Tarjeta de Crédito',
        description: 'Tarjeta de consumo bancaria',
        logo: 'logo.png',
        date_release: '2026-12-01',
        date_revision: '2027-12-01'
      });

      component.onSubmit();

      expect(mockProductService.createProduct).toHaveBeenCalled();
      expect(navigateSpy).toHaveBeenCalledWith(['/products']);
    });

    it('should handle submission errors gracefully', () => {
      mockProductService.createProduct.and.returnValue(throwError(() => ({
        error: { message: 'ID already exists on server' }
      })));

      component.productForm.setValue({
        id: 'trj-crd',
        name: 'Tarjeta de Crédito',
        description: 'Tarjeta de consumo bancaria',
        logo: 'logo.png',
        date_release: '2026-12-01',
        date_revision: '2027-12-01'
      });

      component.onSubmit();
      expect(component.errorMessage).toBe('ID already exists on server');
    });

    it('should reset form on onReset', () => {
      component.productForm.get('name')?.setValue('Visa Card');
      component.onReset();
      expect(component.productForm.get('name')?.value).toBeNull();
    });
  });

  describe('Edit Mode', () => {
    beforeEach(() => {
      // Spy on ActivatedRoute params
      spyOn(route.paramMap, 'subscribe').and.callFake((callback: any) => {
        callback(convertToParamMap({ id: 'trj-crd' }));
        return new Subscription();
      });
      fixture.detectChanges();
    });

    it('should identify edit mode and fetch details', () => {
      expect(component.isEditMode).toBeTrue();
      expect(component.productId).toBe('trj-crd');
      expect(mockProductService.getProducts).toHaveBeenCalled();
      expect(component.productForm.get('name')?.value).toBe('Tarjeta de Crédito');
    });

    it('should disable ID control in edit mode', () => {
      expect(component.productForm.get('id')?.disabled).toBeTrue();
    });

    it('should call updateProduct on submit when form is valid', () => {
      const navigateSpy = spyOn(router, 'navigate');
      mockProductService.updateProduct.and.returnValue(of(dummyProducts[0]));

      component.onSubmit();

      expect(mockProductService.updateProduct).toHaveBeenCalledWith('trj-crd', jasmine.any(Object));
      expect(navigateSpy).toHaveBeenCalledWith(['/products']);
    });

    it('should reset to loaded details on onReset', () => {
      component.productForm.get('name')?.setValue('Modificado');
      component.onReset();
      expect(component.productForm.get('name')?.value).toBe('Tarjeta de Crédito');
    });
  });
});

// Import dummy subscription just in case
import { Subscription } from 'rxjs';
