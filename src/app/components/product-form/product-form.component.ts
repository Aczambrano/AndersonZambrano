import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { ProductService } from '../../core/services/product.service';
import { CustomValidators } from '../../core/validators/custom-validators';
import { Product } from '../../core/models/product.model';

@Component({
  selector: 'app-product-form',
  templateUrl: './product-form.component.html',
  styleUrls: ['./product-form.component.css']
})
export class ProductFormComponent implements OnInit, OnDestroy {
  productForm!: FormGroup;
  isEditMode = false;
  productId = '';
  errorMessage = '';
  private releaseDateSub?: Subscription;

  constructor(
    private fb: FormBuilder,
    private productService: ProductService,
    private router: Router,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    // 1. Inicializar el formulario con validaciones requeridas
    this.initForm();

    // 2. Detectar si estamos en modo edición leyendo el ID desde la ruta
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) {
        this.isEditMode = true;
        this.productId = id;
        this.loadProductDetails(id);
      }
    });

    // 3. Suscripción para autocalcular la fecha de revisión
    this.setupDateRevisionAutocalculate();
  }

  ngOnDestroy(): void {
    if (this.releaseDateSub) {
      this.releaseDateSub.unsubscribe();
    }
  }

  private initForm(): void {
    this.productForm = this.fb.group({
      id: [
        '',
        [
          Validators.required,
          Validators.minLength(3),
          Validators.maxLength(10)
        ],
        [CustomValidators.idUnique(this.productService)]
      ],
      name: [
        '',
        [
          Validators.required,
          Validators.minLength(5),
          Validators.maxLength(100)
        ]
      ],
      description: [
        '',
        [
          Validators.required,
          Validators.minLength(10),
          Validators.maxLength(200)
        ]
      ],
      logo: ['', Validators.required],
      date_release: [
        '',
        [Validators.required, CustomValidators.releaseDate()]
      ],
      date_revision: [
        { value: '', disabled: true }, // Mantenemos la fecha de revisión deshabilitada/readonly para el usuario
        [Validators.required]
      ]
    }, {
      // Validador de grupo de respaldo para garantizar consistencia
      validators: [CustomValidators.revisionDate('date_release')]
    });
  }

  private loadProductDetails(id: string): void {
    // En modo edición el ID no es editable
    const idControl = this.productForm.get('id');
    idControl?.disable();
    // Limpiamos validadores asíncronos en modo edición ya que el ID ya existe y no cambiará
    idControl?.clearAsyncValidators();
    idControl?.updateValueAndValidity();

    this.productService.getProducts().subscribe({
      next: (products) => {
        const product = products.find(p => p.id === id);
        if (product) {
          // Formateamos fechas para controles tipo input[type="date"] (YYYY-MM-DD)
          const formattedRelease = this.formatDateForInput(product.date_release);
          const formattedRevision = this.formatDateForInput(product.date_revision);

          this.productForm.patchValue({
            id: product.id,
            name: product.name,
            description: product.description,
            logo: product.logo,
            date_release: formattedRelease,
            date_revision: formattedRevision
          });
        } else {
          this.errorMessage = 'No se encontró el producto a editar.';
        }
      },
      error: () => {
        this.errorMessage = 'Error al cargar los detalles del producto.';
      }
    });
  }

  private setupDateRevisionAutocalculate(): void {
    this.releaseDateSub = this.productForm.get('date_release')?.valueChanges.subscribe(val => {
      if (val) {
        const releaseDate = new Date(val + 'T00:00:00');
        if (!isNaN(releaseDate.getTime())) {
          const revisionDate = new Date(releaseDate);
          revisionDate.setFullYear(revisionDate.getFullYear() + 1);

          const formattedRevision = this.formatDateForInput(revisionDate.toISOString());
          this.productForm.get('date_revision')?.setValue(formattedRevision);
        }
      } else {
        this.productForm.get('date_revision')?.setValue('');
      }
    });
  }

  onSubmit(): void {
    if (this.productForm.invalid) {
      this.productForm.markAllAsTouched();
      return;
    }

    // Obtenemos los valores incluyendo los deshabilitados (como id en modo edición, y date_revision)
    const productData: Product = this.productForm.getRawValue();
    this.errorMessage = '';

    if (this.isEditMode) {
      this.productService.updateProduct(this.productId, productData).subscribe({
        next: () => {
          this.router.navigate(['/products']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Error al actualizar el producto financiero.';
        }
      });
    } else {
      this.productService.createProduct(productData).subscribe({
        next: () => {
          this.router.navigate(['/products']);
        },
        error: (err) => {
          this.errorMessage = err.error?.message || 'Error al agregar el producto financiero.';
        }
      });
    }
  }

  onReset(): void {
    if (this.isEditMode) {
      // En edición restablecemos los detalles originales
      this.loadProductDetails(this.productId);
    } else {
      // En creación reiniciamos todo el formulario
      this.productForm.reset();
      this.productForm.get('id')?.enable();
    }
    this.errorMessage = '';
  }

  // Helpers de validación para uso en plantilla
  isFieldInvalid(fieldName: string): boolean {
    const control = this.productForm.get(fieldName);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  getFieldError(fieldName: string, errorKey: string): boolean {
    const control = this.productForm.get(fieldName);
    return !!(control && control.hasError(errorKey));
  }

  private formatDateForInput(dateStr: string): string {
    if (!dateStr) return '';
    // Si la fecha ya está en formato YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
      return dateStr;
    }
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return '';
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
