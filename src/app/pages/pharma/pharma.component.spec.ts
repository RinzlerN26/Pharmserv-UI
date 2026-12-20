import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of, throwError } from 'rxjs';
import { PharmaService } from '../../services/pharma.service';
import { PharmaComponent } from './pharma.component';

describe('PharmaComponent', () => {
  let fixture: ComponentFixture<PharmaComponent>;
  let component: PharmaComponent;
  let pharmaService: jasmine.SpyObj<PharmaService>;

  beforeEach(() => {
    pharmaService = jasmine.createSpyObj('PharmaService', [
      'getPharmaEntries',
      'addPharmaEntry',
    ]);
    pharmaService.getPharmaEntries.and.returnValue(
      of({
        content: [
          { pharmaId: 7, medicineName: 'Paracetamol', purchaseRate: 12.5 },
        ],
        totalElements: 11,
        totalPages: 2,
      }),
    );
    TestBed.configureTestingModule({
      imports: [PharmaComponent],
      providers: [{ provide: PharmaService, useValue: pharmaService }],
    });
    fixture = TestBed.createComponent(PharmaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show the entries from the server', () => {
    const row = fixture.nativeElement.querySelector('tbody tr');

    expect(row.textContent).toContain('Paracetamol');
    expect(row.textContent).toContain('12.5');
  });

  it('should go back to page 1 on a new search', () => {
    component.onPageChange(2);
    component.onSearchChange('para');

    expect(pharmaService.getPharmaEntries.calls.mostRecent().args).toEqual([
      1,
      10,
      'para',
    ]);
  });

  it('should show the error message from the server', () => {
    spyOn(console, 'error');
    pharmaService.addPharmaEntry.and.returnValue(
      throwError(() => ({
        status: 400,
        error: { message: 'Medicine name is required' },
      })),
    );

    component.addEntry();
    fixture.detectChanges();

    const modal = fixture.nativeElement.querySelector('#addModal');
    expect(modal.textContent).toContain('Medicine name is required');
  });
});
