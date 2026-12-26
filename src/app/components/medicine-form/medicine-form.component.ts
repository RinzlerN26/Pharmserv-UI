import { Component, EventEmitter, Output, ViewChild } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { map } from 'rxjs';
import {
  Medicine,
  MedicineDetails,
  MedicineService,
} from '../../services/medicine.service';
import { ModalFormComponent } from '../modal-form/modal-form.component';

@Component({
  selector: 'app-medicine-form',
  imports: [FormsModule, ModalFormComponent],
  templateUrl: './medicine-form.component.html',
})
export class MedicineFormComponent {
  @Output() saved = new EventEmitter<number>();

  @ViewChild(ModalFormComponent) private modal!: ModalFormComponent;

  medicineId: number | null = null;
  details: MedicineDetails = { name: '', companyName: '', lowStockLimit: 10 };

  constructor(private medicineService: MedicineService) {}

  open(medicine?: Medicine): void {
    this.medicineId = medicine?.id ?? null;
    this.details = {
      name: medicine?.name ?? '',
      companyName: medicine?.companyName ?? '',
      lowStockLimit: medicine?.lowStockLimit ?? 10,
    };
    this.modal.open();
  }

  save(): void {
    const id = this.medicineId;
    const request =
      id === null
        ? this.medicineService
            .addMedicine(this.details)
            .pipe(map((added) => added.id))
        : this.medicineService
            .updateMedicine(id, this.details)
            .pipe(map(() => id));

    this.modal.save(request, (savedId) => this.saved.emit(savedId));
  }
}
