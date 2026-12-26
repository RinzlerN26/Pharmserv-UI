import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';
import { MedicineService } from '../../services/medicine.service';
import { MedicinesComponent } from './medicines.component';

describe('MedicinesComponent', () => {
  let fixture: ComponentFixture<MedicinesComponent>;
  let component: MedicinesComponent;
  let medicineService: jasmine.SpyObj<MedicineService>;

  beforeEach(() => {
    medicineService = jasmine.createSpyObj('MedicineService', [
      'getMedicines',
      'addMedicine',
    ]);
    medicineService.getMedicines.and.returnValue(
      of({
        content: [
          {
            id: 7,
            name: 'Paracetamol',
            companyName: 'Cipla',
            lowStockLimit: 10,
            totalStock: 58,
            sellableStock: 8,
            nearestExpiry: '2030-12-31',
            lowStock: true,
          },
        ],
        totalElements: 11,
        totalPages: 2,
      }),
    );
    TestBed.configureTestingModule({
      imports: [MedicinesComponent],
      providers: [
        provideRouter([]),
        { provide: MedicineService, useValue: medicineService },
      ],
    });
    fixture = TestBed.createComponent(MedicinesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show the medicines from the server', () => {
    const row = fixture.nativeElement.querySelector('tbody tr');

    expect(row.textContent).toContain('Paracetamol');
    expect(row.textContent).toContain('58');
    expect(row.textContent).toContain('Low stock');
    expect(row.textContent).toContain('50 cannot be');
  });

  it('should go back to page 1 on a new search', () => {
    component.onPageChange(2);
    component.onSearchChange('para');

    expect(medicineService.getMedicines.calls.mostRecent().args).toEqual([
      1,
      10,
      'para',
    ]);
  });

  it('should show the error message from the server', () => {
    medicineService.addMedicine.and.returnValue(
      throwError(() => ({
        status: 400,
        error: { message: 'Medicine name is required' },
      })),
    );

    const form = fixture.nativeElement.querySelector('app-medicine-form form');
    form.dispatchEvent(new Event('submit'));
    fixture.detectChanges();

    expect(form.textContent).toContain('Medicine name is required');
  });
});
