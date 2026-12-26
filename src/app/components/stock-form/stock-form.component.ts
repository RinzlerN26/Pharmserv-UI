import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  Batch,
  MedicineService,
  StockChange,
} from '../../services/medicine.service';
import { ModalFormComponent } from '../modal-form/modal-form.component';

@Component({
  selector: 'app-stock-form',
  imports: [CommonModule, FormsModule, ModalFormComponent],
  templateUrl: './stock-form.component.html',
})
export class StockFormComponent {
  @Output() saved = new EventEmitter<void>();

  @ViewChild(ModalFormComponent) private modal!: ModalFormComponent;

  batch: Batch | null = null;
  action: 'received' | 'remove' | 'add' = 'received';
  quantity: number | null = null;
  reason: string = '';

  constructor(private medicineService: MedicineService) {}

  open(batch: Batch): void {
    this.batch = batch;
    this.action = 'received';
    this.quantity = null;
    this.reason = '';
    this.modal.open();
  }

  save(): void {
    if (!this.batch) {
      return;
    }
    if (!this.quantity || this.quantity < 0) {
      this.modal.error = 'Quantity must be greater than 0';
      return;
    }

    const change: StockChange =
      this.action === 'received'
        ? { type: 'PURCHASE', quantityChange: this.quantity, reason: null }
        : {
            type: 'ADJUSTMENT',
            quantityChange:
              this.action === 'remove' ? -this.quantity : this.quantity,
            reason: this.reason,
          };

    this.modal.save(
      this.medicineService.changeStock(this.batch.id, change),
      () => this.saved.emit(),
    );
  }
}
