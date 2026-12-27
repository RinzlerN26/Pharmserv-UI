import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { Modal } from 'bootstrap';
import { environment } from '../../../environments/environment';
import { Medicine } from '../../services/medicine.service';
import { SellFormComponent } from './sell-form.component';

describe('SellFormComponent', () => {
  const salesUrl = `${environment.apiUrl}/sales`;
  const medicine: Medicine = {
    id: 7,
    name: 'Paracetamol',
    companyName: 'Cipla',
    lowStockLimit: 10,
    totalStock: 50,
    sellableStock: 50,
    nearestExpiry: '2030-12-31',
    lowStock: false,
  };

  let fixture: ComponentFixture<SellFormComponent>;
  let component: SellFormComponent;
  let server: HttpTestingController;
  let sold: jasmine.Spy;

  beforeEach(() => {
    spyOn(Modal.prototype, 'show');
    spyOn(Modal.prototype, 'hide');
    TestBed.configureTestingModule({
      imports: [SellFormComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    server = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(SellFormComponent);
    component = fixture.componentInstance;
    sold = jasmine.createSpy('sold');
    component.sold.subscribe(sold);
    fixture.detectChanges();
    component.open(medicine);
  });

  afterEach(() => server.verify());

  function pressSell(): void {
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit'));
    fixture.detectChanges();
  }

  function sell(quantity: number | null, unitPrice: number | null) {
    component.quantity = quantity;
    component.unitPrice = unitPrice;
    pressSell();
    return server.expectOne(salesUrl);
  }

  function keyOf(sale: ReturnType<typeof sell>): string | null {
    return sale.request.headers.get('Idempotency-Key');
  }

  function fail(sale: ReturnType<typeof sell>, status: number): void {
    sale.flush(
      { message: `Error ${status}` },
      { status, statusText: 'Failed' },
    );
    fixture.detectChanges();
  }

  function shownText(): string {
    return fixture.nativeElement.textContent;
  }

  it('should sell and use a new key for the next sale', () => {
    const first = sell(2, 12.5);
    expect(first.request.body).toEqual({
      medicineId: 7,
      quantity: 2,
      unitPrice: 12.5,
    });
    expect(keyOf(first)).toBeTruthy();
    first.flush({ id: 1 });
    expect(sold).toHaveBeenCalledOnceWith({ id: 1 });

    component.open(medicine);
    expect(component.quantity).toBeNull();
    expect(keyOf(sell(2, 12.5))).not.toBe(keyOf(first));
  });

  it('should keep the same sale when the result is unknown', () => {
    const first = sell(2, 12.5);
    first.error(new ProgressEvent('error'));
    fixture.detectChanges();
    expect(shownText()).toContain('it will not be sold twice');

    component.open(medicine);
    expect(component.quantity).toBe(2);
    expect(component.unitPrice).toBe(12.5);
    pressSell();
    const second = server.expectOne(salesUrl);
    expect(keyOf(second)).toBe(keyOf(first));

    fail(second, 500);
    expect(shownText()).toContain('it will not be sold twice');
    component.open(medicine);
    expect(keyOf(sell(2, 12.5))).toBe(keyOf(first));
  });

  for (const status of [400, 429]) {
    it(`should keep the key when retrying an unknown sale gives ${status}`, () => {
      const first = sell(2, 12.5);
      fail(first, 500);
      fail(sell(2, 12.5), status);
      expect(shownText()).toContain(`Error ${status}`);

      component.open(medicine);

      expect(component.quantity).toBe(2);
      expect(keyOf(sell(2, 12.5))).toBe(keyOf(first));
    });
  }

  it('should start a new sale after a sale that was surely not saved', () => {
    const first = sell(2, 12.5);
    fail(first, 409);
    expect(shownText()).toContain('Error 409');

    component.open(medicine);

    expect(component.quantity).toBeNull();
    expect(keyOf(sell(2, 12.5))).not.toBe(keyOf(first));
  });

  it('should warn and use a new key when the earlier sale was saved', () => {
    const first = sell(2, 12.5);
    fail(first, 500);
    fail(sell(3, 12.5), 422);

    expect(shownText()).toContain('Your earlier sale was already saved');
    expect(keyOf(sell(3, 12.5))).not.toBe(keyOf(first));
  });

  it('should not send an invalid quantity or price', () => {
    for (const quantity of [null, 0, -1, 1.5]) {
      component.quantity = quantity;
      component.unitPrice = 10;
      pressSell();
      expect(shownText()).toContain('Quantity must be a whole number');
    }
    for (const unitPrice of [null, 0, -1]) {
      component.quantity = 1;
      component.unitPrice = unitPrice;
      pressSell();
      expect(shownText()).toContain('Selling price must be greater than 0');
    }
    server.expectNone(salesUrl);
  });

  it('should send one request when Sell is pressed twice', () => {
    component.quantity = 2;
    component.unitPrice = 12.5;
    pressSell();
    pressSell();

    server.expectOne(salesUrl).flush({ id: 1 });
    expect(sold).toHaveBeenCalledTimes(1);
  });

  it('should preview only the last quantity typed', fakeAsync(() => {
    component.ngOnDestroy();
    component.ngOnInit();

    const input = fixture.nativeElement.querySelector('#sell-quantity');
    const type = (quantity: string) => {
      input.value = quantity;
      input.dispatchEvent(new Event('input'));
    };
    const expectPreview = (quantity: number) =>
      server.expectOne(`${salesUrl}/preview?medicineId=7&quantity=${quantity}`);

    type('1');
    tick(100);
    type('12');
    tick(300);
    expectPreview(12).flush([
      { batchNumber: 'EARLY', expiryDate: '2030-01-31', quantity: 12 },
    ]);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('li').textContent).toContain(
      'EARLY',
    );

    type('99');
    tick(300);
    expectPreview(99).flush(
      { message: 'Only 50 available to sell.' },
      { status: 409, statusText: 'Conflict' },
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('li')).toBeNull();
    expect(shownText()).toContain('Only 50 available to sell.');
  }));
});
