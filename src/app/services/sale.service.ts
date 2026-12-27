import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Page } from './medicine.service';

export interface SaleRequest {
  medicineId: number;
  quantity: number;
  unitPrice: number;
}

export interface SaleItem {
  batchNumber: string;
  expiryDate: string;
  quantity: number;
}

export interface Sale extends SaleRequest {
  id: number;
  medicineName: string;
  companyName: string;
  total: number;
  createdAt: string;
  items: SaleItem[];
}

@Injectable({
  providedIn: 'root',
})
export class SaleService {
  private salesUrl = `${environment.apiUrl}/sales`;

  constructor(private http: HttpClient) {}

  sell(idempotencyKey: string, sale: SaleRequest): Observable<Sale> {
    return this.http.post<Sale>(this.salesUrl, sale, {
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  }

  preview(medicineId: number, quantity: number): Observable<SaleItem[]> {
    return this.http.get<SaleItem[]>(`${this.salesUrl}/preview`, {
      params: { medicineId, quantity },
    });
  }

  getSales(page: number, size: number): Observable<Page<Sale>> {
    return this.http.get<Page<Sale>>(this.salesUrl, {
      params: { page, size },
    });
  }
}