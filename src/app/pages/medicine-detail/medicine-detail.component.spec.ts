import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import {
  ActivatedRoute,
  convertToParamMap,
  provideRouter,
} from '@angular/router';
import { of } from 'rxjs';
import { SellFormComponent } from '../../components/sell-form/sell-form.component';
import { MedicineService } from '../../services/medicine.service';
import { MedicineDetailComponent } from './medicine-detail.component';

describe('MedicineDetailComponent', () => {
  function details(sellableStock: number) {
    return of({
      medicine: {
        id: 7,
        name: 'Paracetamol',
        companyName: 'Cipla',
        lowStockLimit: 10,
        totalStock: 5,
        sellableStock,
        nearestExpiry: '2030-12-31',
        lowStock: true,
      },
      batches: [],
    });
  }

  it('should show the sale, reload the stock and stop selling at zero', () => {
    const medicineService = jasmine.createSpyObj('MedicineService', [
      'getMedicine',
      'getStockHistory',
    ]);
    medicineService.getMedicine.and.returnValues(details(5), details(0));
    medicineService.getStockHistory.and.returnValue(
      of({ content: [], totalElements: 0, totalPages: 0 }),
    );
    TestBed.configureTestingModule({
      imports: [MedicineDetailComponent],
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        provideRouter([]),
        { provide: MedicineService, useValue: medicineService },
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { paramMap: convertToParamMap({ id: '7' }) } },
        },
      ],
    });
    const fixture = TestBed.createComponent(MedicineDetailComponent);
    fixture.detectChanges();
    const page: HTMLElement = fixture.nativeElement;
    const sellButton = () =>
      Array.from(page.querySelectorAll('button')).find(
        (button) => button.textContent?.trim() === 'Sell',
      )!;
    expect(sellButton().disabled).toBeFalse();

    fixture.debugElement
      .query(By.directive(SellFormComponent))
      .componentInstance.sold.emit({
        id: 1,
        quantity: 5,
        total: 62.5,
        items: [
          { batchNumber: 'EARLY', expiryDate: '2030-01-31', quantity: 3 },
          { batchNumber: 'LATE', expiryDate: '2030-12-31', quantity: 2 },
        ],
      });
    fixture.detectChanges();

    const message = page.querySelector('.alert-success')!.textContent;
    expect(message).toContain('Sold 5 for ₹62.50');
    expect(message).toContain('EARLY (3)');
    expect(message).toContain('LATE (2)');
    expect(medicineService.getMedicine).toHaveBeenCalledTimes(2);
    expect(sellButton().disabled).toBeTrue();
  });
});
