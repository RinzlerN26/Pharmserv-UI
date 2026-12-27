import {
  Component,
  EventEmitter,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  EMPTY,
  Subject,
  Subscription,
  catchError,
  debounceTime,
  switchMap,
  tap,
  throwError,
} from 'rxjs';
import { Medicine } from '../../services/medicine.service';
import { Sale, SaleItem, SaleService } from '../../services/sale.service';
import { ModalFormComponent } from '../modal-form/modal-form.component';

@Component({
  selector: 'app-sell-form',
  imports: [CommonModule, FormsModule, ModalFormComponent],
  templateUrl: './sell-form.component.html',
})
export class SellFormComponent implements OnInit, OnDestroy {
  @Output() sold = new EventEmitter<Sale>();

  @ViewChild(ModalFormComponent) private modal!: ModalFormComponent;

  medicine: Medicine | null = null;
  quantity: number | null = null;
  unitPrice: number | null = null;
  preview: SaleItem[] = [];
  previewError: string = '';

  private idempotencyKey: string = '';
  private unconfirmed: boolean = false;
  private quantityChanges = new Subject<void>();
  private previewSubscription?: Subscription;

  constructor(private saleService: SaleService) {}

  ngOnInit(): void {
    this.previewSubscription = this.quantityChanges
      .pipe(
        tap(() => {
          this.preview = [];
          this.previewError = '';
        }),
        debounceTime(300),
        switchMap(() => this.loadPreview()),
      )
      .subscribe((items) => (this.preview = items));
  }

  ngOnDestroy(): void {
    this.previewSubscription?.unsubscribe();
  }

  open(medicine: Medicine): void {
    this.medicine = medicine;
    if (!this.unconfirmed) {
      this.idempotencyKey = crypto.randomUUID();
      this.quantity = null;
      this.unitPrice = null;
    }
    this.onQuantityChange();
    this.modal.open();
  }

  onQuantityChange(): void {
    this.quantityChanges.next();
  }

  save(): void {
    if (!this.medicine) {
      return;
    }
    if (!this.quantity || !this.isValidQuantity(this.quantity)) {
      this.modal.error = 'Quantity must be a whole number greater than 0';
      return;
    }
    if (!this.unitPrice || this.unitPrice < 0) {
      this.modal.error = 'Selling price must be greater than 0';
      return;
    }

    const isRetry = this.unconfirmed;
    this.unconfirmed = true;
    const request = this.saleService
      .sell(this.idempotencyKey, {
        medicineId: this.medicine.id,
        quantity: this.quantity,
        unitPrice: this.unitPrice,
      })
      .pipe(catchError((err) => this.onSellError(err, isRetry)));

    this.modal.save(request, (sale) => {
      this.unconfirmed = false;
      this.sold.emit(sale);
    });
  }

  private onSellError(err: any, isRetry: boolean) {
    const unknownResult = err.status === 0 || err.status >= 500;
    const settled = [404, 409, 422].includes(err.status);
    this.unconfirmed = unknownResult || (isRetry && !settled);
    if (unknownResult) {
      return this.failWith(
        'Could not confirm the sale. Press Sell again, it will not be sold twice.',
      );
    }
    if (err.status === 422) {
      this.idempotencyKey = crypto.randomUUID();
      return this.failWith(
        'Your earlier sale was already saved. Check the Sales page before selling again.',
      );
    }
    return throwError(() => err);
  }

  private failWith(message: string) {
    return throwError(() => ({ error: { message } }));
  }

  private loadPreview() {
    if (
      !this.medicine ||
      !this.quantity ||
      !this.isValidQuantity(this.quantity)
    ) {
      return EMPTY;
    }
    return this.saleService.preview(this.medicine.id, this.quantity).pipe(
      catchError((err) => {
        this.previewError =
          err.error?.message ?? 'Could not load the batches for this sale.';
        return EMPTY;
      }),
    );
  }

  private isValidQuantity(quantity: number): boolean {
    return Number.isInteger(quantity) && quantity > 0;
  }
}
