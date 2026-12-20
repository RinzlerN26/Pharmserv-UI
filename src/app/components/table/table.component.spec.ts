import { TestBed } from '@angular/core/testing';
import { TableComponent } from './table.component';

describe('TableComponent', () => {
  it('should show the rows and report which one to delete', () => {
    const fixture = TestBed.createComponent(TableComponent);
    const table = fixture.componentInstance;
    table.displayedColumns = ['Medicine', 'Actions'];
    table.data = [{ Medicine: 'Paracetamol' }, { Medicine: 'Ibuprofen' }];
    table.showDeleteUpdate = true;
    const deleted = jasmine.createSpy('deleted');
    table.delete.subscribe(deleted);
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('tbody tr');
    expect(rows.length).toBe(2);
    expect(rows[1].textContent).toContain('Ibuprofen');

    rows[1].querySelector('.btn-danger').click();
    expect(deleted).toHaveBeenCalledOnceWith({ Medicine: 'Ibuprofen' });
  });
});
