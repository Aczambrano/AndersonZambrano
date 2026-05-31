import { Component, OnInit, HostListener } from '@angular/core';
import { Router } from '@angular/router';
import { ProductService } from '../../core/services/product.service';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-list',
  templateUrl: './product-list.component.html',
  styleUrls: ['./product-list.component.css']
})
export class ProductListComponent implements OnInit {
  products: Product[] = [];
  filteredProducts: Product[] = [];
  displayProducts: Product[] = []; // Subconjunto paginado

  searchTerm = '';
  pageSize = 5;
  currentPage = 1;
  totalPages = 1;
  loading = true;
  errorMessage = '';

  activeDropdownId: string | null = null;
  showDeleteModal = false;
  productToDelete: Product | null = null;

  // Mapa para rastrear logotipos con errores de carga y renderizar fallbacks
  logoErrorMap: { [productId: string]: boolean } = {};

  constructor(
    private productService: ProductService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadProducts();
  }

  loadProducts(): void {
    this.loading = true;
    this.errorMessage = '';
    this.productService.getProducts().subscribe({
      next: (data) => {
        this.products = data;
        this.applyFilters();
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = 'No se pudo conectar con el servidor. Por favor, verifica que el backend esté ejecutándose.';
        console.error(err);
      }
    });
  }

  applyFilters(): void {
    // 1. Filtrado local por término de búsqueda (nombre y descripción)
    let list = this.products;
    if (this.searchTerm && this.searchTerm.trim() !== '') {
      const searchLower = this.searchTerm.toLowerCase().trim();
      list = this.products.filter(
        p => p.name.toLowerCase().includes(searchLower) ||
             p.description.toLowerCase().includes(searchLower)
      );
    }

    this.filteredProducts = list;

    // 2. Cálculo de paginación
    this.totalPages = Math.ceil(this.filteredProducts.length / this.pageSize) || 1;
    if (this.currentPage > this.totalPages) {
      this.currentPage = this.totalPages;
    }

    // 3. Slicing para la página actual
    const startIndex = (this.currentPage - 1) * this.pageSize;
    const endIndex = startIndex + this.pageSize;
    this.displayProducts = this.filteredProducts.slice(startIndex, endIndex);
  }

  onSearch(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.searchTerm = target.value;
    this.currentPage = 1;
    this.applyFilters();
  }

  onPageSizeChange(event: Event): void {
    const target = event.target as HTMLSelectElement;
    this.pageSize = Number(target.value);
    this.currentPage = 1;
    this.applyFilters();
  }

  onPageChange(page: number): void {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.applyFilters();
    }
  }

  // Menú Contextual (F5/F6)
  toggleDropdown(productId: string, event: Event): void {
    event.stopPropagation(); // Evitamos que el click en el documento lo cierre inmediatamente
    if (this.activeDropdownId === productId) {
      this.activeDropdownId = null;
    } else {
      this.activeDropdownId = productId;
    }
  }

  @HostListener('document:click')
  closeDropdowns(): void {
    this.activeDropdownId = null;
  }

  onEdit(product: Product): void {
    this.router.navigate(['/products/edit', product.id]);
  }

  onDeleteClick(product: Product): void {
    this.productToDelete = product;
    this.showDeleteModal = true;
  }

  confirmDelete(): void {
    if (this.productToDelete) {
      this.errorMessage = '';
      this.productService.deleteProduct(this.productToDelete.id).subscribe({
        next: () => {
          this.showDeleteModal = false;
          this.productToDelete = null;
          this.loadProducts(); // Recarga la lista completa
        },
        error: (err) => {
          this.showDeleteModal = false;
          this.errorMessage = err.error?.message || 'Error al eliminar el producto financiero.';
          console.error(err);
        }
      });
    }
  }

  cancelDelete(): void {
    this.showDeleteModal = false;
    this.productToDelete = null;
  }

  // Fallback de iniciales del logo
  getLogoInitials(name: string): string {
    if (!name) return '';
    const words = name.trim().split(/\s+/);
    if (words.length >= 2) {
      return (words[0][0] + words[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
  }

  handleLogoError(productId: string): void {
    this.logoErrorMap[productId] = true;
  }
}
