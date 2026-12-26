import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MedicineFormComponent } from '../../components/medicine-form/medicine-form.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { SearchComponent } from '../../components/search/search.component';
import { Medicine, MedicineService } from '../../services/medicine.service';

@Component({
  selector: 'app-medicines',
  imports: [
    CommonModule,
    RouterLink,
    MedicineFormComponent,
    PaginationComponent,
    SearchComponent,
  ],
  templateUrl: './medicines.component.html',
})
export class MedicinesComponent implements OnInit {
  medicines: Medicine[] | null = null;
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 0;
  totalItems: number = 0;
  searchTerm: string = '';
  loadError: string = '';

  constructor(
    private medicineService: MedicineService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.loadMedicines();
  }

  loadMedicines(): void {
    this.loadError = '';
    this.medicineService
      .getMedicines(this.currentPage, this.pageSize, this.searchTerm)
      .subscribe({
        next: (page) => {
          this.medicines = page.content;
          this.totalItems = page.totalElements;
          this.totalPages = page.totalPages;
        },
        error: (err) => {
          this.loadError =
            err.error?.message ?? 'Could not load the medicines.';
        },
      });
  }

  onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm;
    this.currentPage = 1;
    this.loadMedicines();
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadMedicines();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadMedicines();
  }

  openMedicine(id: number): void {
    this.router.navigate(['/pharma', id]);
  }
}
