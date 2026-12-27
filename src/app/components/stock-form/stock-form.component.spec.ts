import { TestBed } from '@angular/core/testing';
import { Modal } from 'bootstrap';
import { of } from 'rxjs';
import { Batch, MedicineService } from '../../services/medicine.service';
import { StockFormComponent } from './stock-form.component';

describe('StockFormComponent', () => {
  const batch: Batch = {
    id: 3,
    batchNumber: 'B1',
    dealerName: 'Dealer',
    purchaseRate: 8,
    expiryDate: '2030-12-31',
    daysToExpiry: 1000,
    quantity: 10,
  };

  it('should remove stock with a minus and add received stock with a plus', () => {
    spyOn(Modal.prototype, 'show');
    spyOn(Modal.prototype, 'hide');
    const medicineService = jasmine.createSpyObj('MedicineService', [
      'changeStock',
    ]);
    medicineService.changeStock.and.returnValue(of(batch));
    TestBed.configureTestingModule({
      imports: [StockFormComponent],
      providers: [{ provide: MedicineService, useValue: medicineService }],
    });
    const fixture = TestBed.createComponent(StockFormComponent);
    const component = fixture.componentInstance;
    fixture.detectChanges();

    component.open(batch);
    component.action = 'remove';
    component.quantity = 4;
    component.reason = 'Damaged';
    component.save();
    expect(medicineService.changeStock).toHaveBeenCalledWith(3, {
      type: 'ADJUSTMENT',
      quantityChange: -4,
      reason: 'Damaged',
    });

    component.open(batch);
    component.quantity = 4;
    component.save();
    expect(medicineService.changeStock).toHaveBeenCalledWith(3, {
      type: 'PURCHASE',
      quantityChange: 4,
      reason: null,
    });
  });
});
