import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import {
  Batch,
  BatchDetails,
  MedicineService,
} from '../../services/medicine.service';
import { ModalFormComponent } from '../modal-form/modal-form.component';

@Component({
  selector: 'app-batch-form',
  imports: [CommonModule, FormsModule, ModalFormComponent],
  templateUrl: './batch-form.component.html',
})
export class BatchFormComponent {
  @Input({ required: true }) medicineId!: number;
  @Output() saved = new EventEmitter<void>();

  @ViewChild(ModalFormComponent) private modal!: ModalFormComponent;

  batchId: number | null = null;
  details: BatchDetails = this.detailsOf();
  quantity: number | null = null;

  constructor(private medicineService: MedicineService) {}

  open(batch?: Batch): void {
    this.batchId = batch?.id ?? null;
    this.details = this.detailsOf(batch);
    this.quantity = null;
    this.modal.open();
  }

  save(): void {
    const request: Observable<unknown> =
      this.batchId === null
        ? this.medicineService.addBatch(
            this.medicineId,
            this.details,
            this.quantity,
          )
        : this.medicineService.updateBatch(this.batchId, this.details);

    this.modal.save(request, () => this.saved.emit());
  }

  private detailsOf(batch?: Batch): BatchDetails {
    return {
      batchNumber: batch?.batchNumber ?? '',
      dealerName: batch?.dealerName ?? '',
      purchaseRate: batch?.purchaseRate ?? null,
      expiryDate: batch?.expiryDate ?? null,
    };
  }
}
