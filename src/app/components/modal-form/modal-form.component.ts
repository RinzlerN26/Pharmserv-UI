import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  Output,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Observable } from 'rxjs';
import { Modal } from 'bootstrap';

@Component({
  selector: 'app-modal-form',
  imports: [CommonModule, FormsModule],
  templateUrl: './modal-form.component.html',
})
export class ModalFormComponent implements OnDestroy {
  @Input() heading: string = '';
  @Input() submitLabel: string = 'Save';
  @Output() submitted = new EventEmitter<void>();

  @ViewChild('modal') private modalElement!: ElementRef<HTMLElement>;

  error: string = '';
  saving: boolean = false;

  open(): void {
    this.error = '';
    this.modal.show();
  }

  close(): void {
    (document.activeElement as HTMLElement)?.blur();
    this.modal.hide();
  }

  onSubmit(): void {
    if (!this.saving) {
      this.submitted.emit();
    }
  }

  save<T>(request: Observable<T>, onSaved: (result: T) => void): void {
    this.error = '';
    this.saving = true;
    request.subscribe({
      next: (result) => {
        this.saving = false;
        this.close();
        onSaved(result);
      },
      error: (err) => {
        this.saving = false;
        this.error = err.error?.message ?? 'Could not save. Please try again.';
      },
    });
  }

  ngOnDestroy(): void {
    this.modal.hide();
  }

  private get modal(): Modal {
    return Modal.getOrCreateInstance(this.modalElement.nativeElement);
  }
}
