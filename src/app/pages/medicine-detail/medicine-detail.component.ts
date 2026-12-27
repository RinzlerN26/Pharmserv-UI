import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BatchFormComponent } from '../../components/batch-form/batch-form.component';
import { MedicineFormComponent } from '../../components/medicine-form/medicine-form.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { SellFormComponent } from '../../components/sell-form/sell-form.component';
import { StockFormComponent } from '../../components/stock-form/stock-form.component';
import {
  Batch,
  Medicine,
  MedicineService,
  StockMovement,
} from '../../services/medicine.service';
import { Sale } from '../../services/sale.service';

@Component({
  selector: 'app-medicine-detail',
  imports: [
    CommonModule,
    RouterLink,
    BatchFormComponent,
    MedicineFormComponent,
    PaginationComponent,
    SellFormComponent,
    StockFormComponent,
  ],
  templateUrl: './medicine-detail.component.html',
})
export class MedicineDetailComponent implements OnInit {
  medicineId: number;
  medicine: Medicine | null = null;
  batches: Batch[] = [];
  loadError: string = '';
  lastSale: Sale | null = null;

  history: StockMovement[] = [];
  historyPage: number = 1;
  historySize: number = 10;
  historyTotalPages: number = 0;
  historyTotalItems: number = 0;

  readonly movementLabels = {
    OPENING: 'Opening',
    PURCHASE: 'Received',
    SALE: 'Sold',
    ADJUSTMENT: 'Adjusted',
  };

  constructor(
    private medicineService: MedicineService,
    private router: Router,
    route: ActivatedRoute,
  ) {
    this.medicineId = Number(route.snapshot.paramMap.get('id'));
  }

  ngOnInit(): void {
    this.reload();
  }

  reload(): void {
    this.loadError = '';
    this.historyPage = 1;
    this.medicineService.getMedicine(this.medicineId).subscribe({
      next: ({ medicine, batches }) => {
        this.medicine = medicine;
        this.batches = batches;
      },
      error: (err) => this.showLoadError(err),
    });
    this.loadHistory();
  }

  loadHistory(): void {
    this.medicineService
      .getStockHistory(this.medicineId, this.historyPage, this.historySize)
      .subscribe({
        next: (page) => {
          this.history = page.content;
          this.historyTotalItems = page.totalElements;
          this.historyTotalPages = page.totalPages;
        },
        error: (err) => this.showLoadError(err),
      });
  }

  onSold(sale: Sale): void {
    this.lastSale = sale;
    this.reload();
  }

  onHistoryPageChange(page: number): void {
    this.historyPage = page;
    this.loadHistory();
  }

  onHistorySizeChange(size: number): void {
    this.historySize = size;
    this.historyPage = 1;
    this.loadHistory();
  }

  deleteMedicine(medicine: Medicine): void {
    const message =
      `Delete "${medicine.name}"? ` +
      'Its batches and stock history will also be deleted. This cannot be undone.';
    if (!confirm(message)) {
      return;
    }
    this.medicineService.deleteMedicine(medicine.id).subscribe({
      next: () => this.router.navigate(['/pharma']),
      error: (err) =>
        alert(err.error?.message ?? 'Could not delete the medicine.'),
    });
  }

  deleteBatch(batch: Batch): void {
    const message =
      `Delete batch "${batch.batchNumber}" with ${batch.quantity} in stock? ` +
      'Its stock history will also be deleted. This cannot be undone.';
    if (!confirm(message)) {
      return;
    }
    this.medicineService.deleteBatch(batch.id).subscribe({
      next: () => this.reload(),
      error: (err) =>
        alert(err.error?.message ?? 'Could not delete the batch.'),
    });
  }

  expiryBadge(days: number | null): { text: string; style: string } | null {
    if (days === null) {
      return { text: 'No expiry date', style: 'text-bg-secondary' };
    }
    if (days < 0) {
      return { text: 'Expired', style: 'text-bg-danger' };
    }
    if (days > 90) {
      return null;
    }
    return {
      text: days === 0 ? 'Expires today' : `${days} days left`,
      style: days <= 30 ? 'text-bg-warning' : 'text-bg-info',
    };
  }

  private showLoadError(err: any): void {
    this.loadError = err.error?.message ?? 'Could not load the medicine.';
  }
}
