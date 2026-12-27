import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { Sale, SaleService } from '../../services/sale.service';

@Component({
  selector: 'app-sales',
  imports: [CommonModule, RouterLink, PaginationComponent],
  templateUrl: './sales.component.html',
})
export class SalesComponent implements OnInit {
  sales: Sale[] | null = null;
  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 0;
  totalItems: number = 0;
  loadError: string = '';

  constructor(private saleService: SaleService) {}

  ngOnInit(): void {
    this.loadSales();
  }

  loadSales(): void {
    this.loadError = '';
    this.saleService.getSales(this.currentPage, this.pageSize).subscribe({
      next: (page) => {
        this.sales = page.content;
        this.totalItems = page.totalElements;
        this.totalPages = page.totalPages;
      },
      error: (err) => {
        this.loadError = err.error?.message ?? 'Could not load the sales.';
      },
    });
  }

  onPageChange(page: number): void {
    this.currentPage = page;
    this.loadSales();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;
    this.loadSales();
  }
}
