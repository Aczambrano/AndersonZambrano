import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { ProductListComponent } from './product-list.component';
import { ProductService } from '../../core/services/product.service';
import { ModalComponent } from '../../shared/components/modal/modal.component';
import { Product } from '../../core/models/product.model';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let mockProductService: jasmine.SpyObj<ProductService>;
  let router: Router;

  const dummyProducts: Product[] = [
    {
      id: 'p1',
      name: 'Visa Card',
      description: 'Visa gold card',
      logo: 'visa.png',
      date_release: '2026-05-30',
      date_revision: '2027-05-30'
    },
    {
      id: 'p2',
      name: 'Mastercard Gold',
      description: 'Mastercard standard',
      logo: 'master.png',
      date_release: '2026-06-30',
      date_revision: '2027-06-30'
    }
  ];

  beforeEach(async () => {
    mockProductService = jasmine.createSpyObj('ProductService', ['getProducts', 'deleteProduct']);
    mockProductService.getProducts.and.returnValue(of(dummyProducts));

    await TestBed.configureTestingModule({
      declarations: [ ProductListComponent, ModalComponent ],
      imports: [ RouterTestingModule, HttpClientTestingModule ],
      providers: [
        { provide: ProductService, useValue: mockProductService }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load products on init', () => {
    expect(mockProductService.getProducts).toHaveBeenCalled();
    expect(component.products).toEqual(dummyProducts);
    expect(component.loading).toBeFalse();
  });

  it('should handle load error gracefully', () => {
    mockProductService.getProducts.and.returnValue(throwError(() => 'API down'));
    component.loadProducts();
    expect(component.loading).toBeFalse();
    expect(component.errorMessage).toContain('No se pudo conectar');
  });

  it('should filter products by name or description on search', () => {
    const event = { target: { value: 'Master' } } as unknown as Event;
    component.onSearch(event);
    expect(component.filteredProducts.length).toBe(1);
    expect(component.filteredProducts[0].id).toBe('p2');
  });

  it('should change page size and reset current page to 1', () => {
    const event = { target: { value: '20' } } as unknown as Event;
    component.onPageSizeChange(event);
    expect(component.pageSize).toBe(20);
    expect(component.currentPage).toBe(1);
  });

  it('should navigate between pages correctly', () => {
    component.products = Array.from({ length: 12 }, (_, i) => ({
      id: `id${i}`,
      name: `Name ${i}`,
      description: `Description ${i}`,
      logo: '',
      date_release: '',
      date_revision: ''
    }));
    component.pageSize = 5;
    component.applyFilters();
    expect(component.totalPages).toBe(3);

    component.onPageChange(2);
    expect(component.currentPage).toBe(2);
    expect(component.displayProducts.length).toBe(5);
  });

  it('should toggle contextual dropdown state', () => {
    const mockEvent = jasmine.createSpyObj('Event', ['stopPropagation']);
    component.toggleDropdown('p1', mockEvent);
    expect(mockEvent.stopPropagation).toHaveBeenCalled();
    expect(component.activeDropdownId).toBe('p1');

    component.toggleDropdown('p1', mockEvent);
    expect(component.activeDropdownId).toBeNull();
  });

  it('should navigate to edit onEdit', () => {
    const navigateSpy = spyOn(router, 'navigate');
    component.onEdit(dummyProducts[0]);
    expect(navigateSpy).toHaveBeenCalledWith(['/products/edit', 'p1']);
  });

  it('should show delete modal when click delete', () => {
    component.onDeleteClick(dummyProducts[0]);
    expect(component.productToDelete).toEqual(dummyProducts[0]);
    expect(component.showDeleteModal).toBeTrue();
  });

  it('should call service delete and refresh products on confirmDelete', () => {
    mockProductService.deleteProduct.and.returnValue(of({}));
    component.productToDelete = dummyProducts[0];
    component.showDeleteModal = true;

    spyOn(component, 'loadProducts');
    component.confirmDelete();

    expect(mockProductService.deleteProduct).toHaveBeenCalledWith('p1');
    expect(component.showDeleteModal).toBeFalse();
    expect(component.loadProducts).toHaveBeenCalled();
  });

  it('should close delete modal on cancelDelete', () => {
    component.productToDelete = dummyProducts[0];
    component.showDeleteModal = true;
    component.cancelDelete();
    expect(component.showDeleteModal).toBeFalse();
    expect(component.productToDelete).toBeNull();
  });

  it('should compute logo initials correctly', () => {
    expect(component.getLogoInitials('Tarjeta Gold')).toBe('TG');
    expect(component.getLogoInitials('Gold')).toBe('GO');
    expect(component.getLogoInitials('')).toBe('');
  });

  it('should register logo error', () => {
    component.handleLogoError('p1');
    expect(component.logoErrorMap['p1']).toBeTrue();
  });
});
