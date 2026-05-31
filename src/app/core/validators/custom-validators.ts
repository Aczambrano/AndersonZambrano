import { AbstractControl, AsyncValidatorFn, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Observable, of } from 'rxjs';
import { map, catchError, first } from 'rxjs/operators';
import { ProductService } from '../services/product.service';

export class CustomValidators {
  /**
   * Validador síncrono para la Fecha de Liberación.
   * Debe ser igual o mayor a la fecha actual (hoy) en la zona horaria local.
   */
  static releaseDate(): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      // Evitamos problemas de zona horaria concatenando T00:00:00
      const inputDate = new Date(control.value + 'T00:00:00');
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return inputDate >= today ? null : { invalidReleaseDate: true };
    };
  }

  /**
   * Validador síncrono para la Fecha de Revisión.
   * Debe ser exactamente un año posterior a la fecha de liberación.
   */
  static revisionDate(releaseControlName: string): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (!control.value) {
        return null;
      }

      const formGroup = control.parent;
      if (!formGroup) {
        return null;
      }

      const releaseValue = formGroup.get(releaseControlName)?.value;
      if (!releaseValue) {
        return null;
      }

      const releaseDate = new Date(releaseValue + 'T00:00:00');
      const revisionDate = new Date(control.value + 'T00:00:00');

      const expectedRevisionDate = new Date(releaseDate);
      expectedRevisionDate.setFullYear(expectedRevisionDate.getFullYear() + 1);

      return expectedRevisionDate.getTime() === revisionDate.getTime()
        ? null
        : { invalidRevisionDate: true };
    };
  }

  /**
   * Validador asíncrono para verificar si el ID del producto ya existe en el backend.
   */
  static idUnique(productService: ProductService): AsyncValidatorFn {
    return (control: AbstractControl): Observable<ValidationErrors | null> => {
      if (!control.value || control.pristine) {
        return of(null);
      }

      return productService.checkIdExists(control.value).pipe(
        map(exists => (exists ? { idExists: true } : null)),
        catchError(() => of(null)),
        first() // Cerramos el observable para que el validador finalice
      );
    };
  }
}
