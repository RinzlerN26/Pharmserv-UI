import { Component } from '@angular/core';
import { TableComponent } from '../../components/table/table.component';
import { SearchComponent } from '../../components/search/search.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { PharmaService } from '../../services/pharma.service';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Modal } from 'bootstrap';
@Component({
  selector: 'app-pharma',
  imports: [
    TableComponent,
    SearchComponent,
    PaginationComponent,
    CommonModule,
    FormsModule,
  ],
  templateUrl: './pharma.component.html',
  styleUrl: './pharma.component.scss',
})
export class PharmaComponent {
  constructor(private pharmaService: PharmaService) {}

  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 0;
  totalItems: number = 0;
  searchTerm: string = '';
  formError: string = '';
  loadError: string = '';

  onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm;
    this.currentPage = 1;
    this.loadPharmaData();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadPharmaData();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadPharmaData();
  }

  columns: string[] = [
    'Id',
    'Medicine',
    'Company',
    'Purchase Rate',
    'Dealer',
    'Expiry',
    'Actions',
  ];

  pharmaData: any[] = [];

  selectedRow: any = {};

  newPharmaEntry: any = this.emptyEntry();

  formFields: any = [
    { label: 'Medicine', key: 'Medicine', type: 'text' },
    { label: 'Company', key: 'Company', type: 'text' },
    { label: 'Purchase Rate', key: 'Purchase Rate', type: 'text' },
    { label: 'Dealer', key: 'Dealer', type: 'text' },
    { label: 'Expiry', key: 'Expiry', type: 'date' },
  ];

  loadPharmaData(): void {
    this.loadError = '';
    this.pharmaService
      .getPharmaEntries(this.currentPage, this.pageSize, this.searchTerm)
      .subscribe({
        next: (response) => {
          if (response.content.length === 0 && this.currentPage > 1) {
            this.currentPage = Math.max(response.totalPages, 1);
            this.loadPharmaData();
            return;
          }

          this.pharmaData = response.content.map(
            (item: any, index: number) => ({
              Id: (this.currentPage - 1) * this.pageSize + index + 1,
              Medicine: item.medicineName,
              Company: item.companyName,
              'Purchase Rate': item.purchaseRate,
              Dealer: item.dealerName,
              Expiry: item.expiryDate,
              pharmaId: item.pharmaId,
            }),
          );

          this.totalItems = response.totalElements;
          this.totalPages = response.totalPages;
        },

        error: (err) => {
          console.error('Failed to load pharma data', err);
          this.loadError = err.error?.message ?? 'Could not load the entries.';
        },
      });
  }

  ngOnInit() {
    this.loadPharmaData();
  }

  private emptyEntry() {
    return {
      Medicine: '',
      Company: '',
      'Purchase Rate': '',
      Dealer: '',
      Expiry: '',
    };
  }

  private showFormError(err: any, modal: Modal): void {
    if (err.status === 401) {
      modal.hide();
      return;
    }
    this.formError = err.error?.message ?? 'Could not save the entry.';
  }

  handleAddEntry() {
    this.formError = '';
    const modalElement = document.getElementById('addModal');
    if (modalElement) {
      const modal = Modal.getInstance(modalElement) || new Modal(modalElement);
      modal.show();
    }
  }

  addEntry() {
    const modalElement = document.getElementById('addModal');
    if (modalElement) {
      const modal = Modal.getInstance(modalElement) || new Modal(modalElement);
      const pharmaDetails = {
        medicineName: this.newPharmaEntry.Medicine,
        companyName: this.newPharmaEntry.Company,
        purchaseRate: this.newPharmaEntry['Purchase Rate'] || 0,
        dealerName: this.newPharmaEntry.Dealer,
        expiryDate: this.newPharmaEntry.Expiry,
      };
      this.formError = '';
      this.pharmaService.addPharmaEntry(pharmaDetails).subscribe({
        next: () => {
          this.newPharmaEntry = this.emptyEntry();
          this.loadPharmaData();
          alert('Entry Added Successfully.');
          (document.activeElement as HTMLElement)?.blur();
          setTimeout(() => {
            modal.hide();
          }, 10);
        },
        error: (err) => {
          console.error('Failed to add pharma entry', err);
          this.showFormError(err, modal);
        },
      });
    }
  }

  handleUpdateEntry(row: any) {
    this.formError = '';
    this.selectedRow = { ...row };
    const modalElement = document.getElementById('updateModal');
    if (modalElement) {
      const modal = Modal.getInstance(modalElement) || new Modal(modalElement);
      modal.show();
    }
  }

  updateEntry() {
    const modalElement = document.getElementById('updateModal');
    if (modalElement) {
      const modal = Modal.getInstance(modalElement) || new Modal(modalElement);
      const pharmaDetails = {
        medicineName: this.selectedRow.Medicine,
        companyName: this.selectedRow.Company,
        purchaseRate: this.selectedRow['Purchase Rate'] || 0,
        dealerName: this.selectedRow.Dealer,
        expiryDate: this.selectedRow.Expiry,
      };
      const pharmaIntId = parseInt(this.selectedRow.pharmaId || '0', 10);
      this.formError = '';
      this.pharmaService
        .updatePharmaEntry(pharmaIntId, pharmaDetails)
        .subscribe({
          next: () => {
            this.loadPharmaData();
            alert('Entry Updated Successfully.');
            (document.activeElement as HTMLElement)?.blur();
            setTimeout(() => {
              modal.hide();
            }, 10);
          },
          error: (err) => {
            console.error('Failed to update pharma entry', err);
            this.showFormError(err, modal);
          },
        });
    }
  }

  handleDeleteEntry(row: any) {
    if (!confirm(`Delete "${row.Medicine}"? This cannot be undone.`)) {
      return;
    }

    const pharmaIntId = parseInt(row.pharmaId || '0', 10);
    this.pharmaService.deletePharmaEntry(pharmaIntId).subscribe({
      next: () => {
        this.loadPharmaData();
      },
      error: (err) => {
        console.error('Failed to delete pharma entry', err);
        alert(err.error?.message ?? 'Could not delete the entry.');
      },
    });
  }
}
