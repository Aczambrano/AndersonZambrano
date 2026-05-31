import { FormControl, FormGroup } from '@angular/forms';
import { of, throwError, Observable } from 'rxjs';
import { CustomValidators } from './custom-validators';
import { ProductService } from '../services/product.service';

describe('CustomValidators', () => {
  describe('releaseDate', () => {
    let validatorFn = CustomValidators.releaseDate();

    it('should return null if control value is empty', () => {
      const control = new FormControl('');
      expect(validatorFn(control)).toBeNull();
    });

    it('should return null for today date', () => {
      const today = new Date();
      const year = today.getFullYear();
      const month = String(today.getMonth() + 1).padStart(2, '0');
      const day = String(today.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;

      const control = new FormControl(formattedDate);
      expect(validatorFn(control)).toBeNull();
    });

    it('should return null for future date', () => {
      const future = new Date();
      future.setFullYear(future.getFullYear() + 2);
      const year = future.getFullYear();
      const month = String(future.getMonth() + 1).padStart(2, '0');
      const day = String(future.getDate()).padStart(2, '0');
      const formattedDate = `${year}-${month}-${day}`;

      const control = new FormControl(formattedDate);
      expect(validatorFn(control)).toBeNull();
    });

    it('should return error object for past date', () => {
      const control = new FormControl('2000-01-01');
      expect(validatorFn(control)).toEqual({ invalidReleaseDate: true });
    });
  });

  describe('revisionDate', () => {
    it('should return null if control has no value', () => {
      const validatorFn = CustomValidators.revisionDate('release');
      const control = new FormControl('');
      expect(validatorFn(control)).toBeNull();
    });

    it('should validate exact one year later date', () => {
      const form = new FormGroup({
        release: new FormControl('2026-05-30'),
        revision: new FormControl('2027-05-30')
      });
      const validatorFn = CustomValidators.revisionDate('release');
      expect(validatorFn(form.get('revision')!)).toBeNull();
    });

    it('should return error if revision date is not exactly one year later', () => {
      const form = new FormGroup({
        release: new FormControl('2026-05-30'),
        revision: new FormControl('2026-06-30')
      });
      const validatorFn = CustomValidators.revisionDate('release');
      expect(validatorFn(form.get('revision')!)).toEqual({ invalidRevisionDate: true });
    });
  });

  describe('idUnique', () => {
    let mockProductService: jasmine.SpyObj<ProductService>;

    beforeEach(() => {
      mockProductService = jasmine.createSpyObj('ProductService', ['checkIdExists']);
    });

    it('should return null if value is empty', (done) => {
      const control = new FormControl('');
      const validator = CustomValidators.idUnique(mockProductService);

      (validator(control) as Observable<any>).subscribe((res: any) => {
        expect(res).toBeNull();
        done();
      });
    });

    it('should return error if ID exists', (done) => {
      mockProductService.checkIdExists.and.returnValue(of(true));
      const control = new FormControl('existent-id');
      control.markAsDirty(); // Mark dirty so validator runs

      const validator = CustomValidators.idUnique(mockProductService);
      (validator(control) as Observable<any>).subscribe((res: any) => {
        expect(mockProductService.checkIdExists).toHaveBeenCalledWith('existent-id');
        expect(res).toEqual({ idExists: true });
        done();
      });
    });

    it('should return null if ID does not exist', (done) => {
      mockProductService.checkIdExists.and.returnValue(of(false));
      const control = new FormControl('new-id');
      control.markAsDirty();

      const validator = CustomValidators.idUnique(mockProductService);
      (validator(control) as Observable<any>).subscribe((res: any) => {
        expect(mockProductService.checkIdExists).toHaveBeenCalledWith('new-id');
        expect(res).toBeNull();
        done();
      });
    });

    it('should return null and handle service errors gracefully', (done) => {
      mockProductService.checkIdExists.and.returnValue(throwError(() => new Error('API Error')));
      const control = new FormControl('some-id');
      control.markAsDirty();

      const validator = CustomValidators.idUnique(mockProductService);
      (validator(control) as Observable<any>).subscribe((res: any) => {
        expect(res).toBeNull();
        done();
      });
    });
  });
});
