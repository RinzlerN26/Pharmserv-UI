import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Page<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
}

export interface MedicineDetails {
  name: string;
  companyName: string;
  lowStockLimit: number | null;
}

export interface Medicine extends MedicineDetails {
  id: number;
  totalStock: number;
  sellableStock: number;
  nearestExpiry: string | null;
  lowStock: boolean;
}

export interface BatchDetails {
  batchNumber: string;
  dealerName: string;
  purchaseRate: number | null;
  expiryDate: string | null;
}

export interface Batch extends BatchDetails {
  id: number;
  daysToExpiry: number | null;
  quantity: number;
}

export interface StockChange {
  type: 'PURCHASE' | 'ADJUSTMENT';
  quantityChange: number;
  reason: string | null;
}

export interface StockMovement {
  id: number;
  batchNumber: string;
  type: 'OPENING' | 'PURCHASE' | 'SALE' | 'ADJUSTMENT';
  quantityChange: number;
  quantityAfter: number;
  reason: string | null;
  createdAt: string;
}

@Injectable({
  providedIn: 'root',
})
export class MedicineService {
  private medicinesUrl = `${environment.apiUrl}/medicines`;
  private batchesUrl = `${environment.apiUrl}/batches`;

  constructor(private http: HttpClient) {}

  getMedicines(
    page: number,
    size: number,
    search: string,
  ): Observable<Page<Medicine>> {
    return this.http.get<Page<Medicine>>(this.medicinesUrl, {
      params: { page, size, search },
    });
  }

  getMedicine(
    id: number,
  ): Observable<{ medicine: Medicine; batches: Batch[] }> {
    return this.http.get<{ medicine: Medicine; batches: Batch[] }>(
      `${this.medicinesUrl}/${id}`,
    );
  }

  addMedicine(details: MedicineDetails): Observable<{ id: number }> {
    return this.http.post<{ id: number }>(this.medicinesUrl, details);
  }

  updateMedicine(id: number, details: MedicineDetails): Observable<void> {
    return this.http.put<void>(`${this.medicinesUrl}/${id}`, details);
  }

  deleteMedicine(id: number): Observable<void> {
    return this.http.delete<void>(`${this.medicinesUrl}/${id}`);
  }

  addBatch(
    medicineId: number,
    batch: BatchDetails,
    quantity: number | null,
  ): Observable<Batch> {
    return this.http.post<Batch>(`${this.medicinesUrl}/${medicineId}/batches`, {
      batch,
      quantity,
    });
  }

  updateBatch(id: number, batch: BatchDetails): Observable<void> {
    return this.http.put<void>(`${this.batchesUrl}/${id}`, batch);
  }

  deleteBatch(id: number): Observable<void> {
    return this.http.delete<void>(`${this.batchesUrl}/${id}`);
  }

  changeStock(batchId: number, change: StockChange): Observable<Batch> {
    return this.http.post<Batch>(`${this.batchesUrl}/${batchId}/stock`, change);
  }

  getStockHistory(
    medicineId: number,
    page: number,
    size: number,
  ): Observable<Page<StockMovement>> {
    return this.http.get<Page<StockMovement>>(
      `${this.medicinesUrl}/${medicineId}/stock-history`,
      { params: { page, size } },
    );
  }
}
