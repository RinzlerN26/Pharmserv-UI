import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Modal } from 'bootstrap';

import { NewUser, UserService } from '../../services/user.service';
import { SearchComponent } from '../../components/search/search.component';
import { PaginationComponent } from '../../components/pagination/pagination.component';
import { TableComponent } from '../../components/table/table.component';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    SearchComponent,
    PaginationComponent,
    TableComponent,
  ],
  templateUrl: './admin.component.html',
  styleUrl: './admin.component.scss',
})
export class AdminComponent implements OnInit {
  columns: string[] = ['Id', 'User Id', 'Name', 'Email', 'Role', 'Actions'];

  users: any[] = [];

  currentPage: number = 1;
  pageSize: number = 10;
  totalPages: number = 0;
  totalItems: number = 0;
  searchTerm: string = '';
  loadError: string = '';
  formError: string = '';

  newUser: NewUser = this.emptyUser();

  constructor(private userService: UserService) {}

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loadError = '';
    this.userService
      .getAllUsers(this.currentPage, this.pageSize, this.searchTerm)
      .subscribe({
        next: (response) => {
          if (response.content.length === 0 && this.currentPage > 1) {
            this.currentPage = Math.max(response.totalPages, 1);
            this.loadUsers();
            return;
          }

          this.users = response.content.map((user: any, index: number) => ({
            Id: (this.currentPage - 1) * this.pageSize + index + 1,

            'User Id': user.userId,
            Name: user.userName,
            Email: user.userEmail,
            Role: user.role,

            userIntId: user.id,
          }));

          this.totalItems = response.totalElements;
          this.totalPages = response.totalPages;
        },

        error: (err) => {
          console.error('Failed to load users', err);
          this.loadError = err.error?.message ?? 'Could not load the users.';
        },
      });
  }

  onSearchChange(searchTerm: string): void {
    this.searchTerm = searchTerm;
    this.currentPage = 1;

    this.loadUsers();
  }

  onPageChange(page: number): void {
    this.currentPage = page;

    this.loadUsers();
  }

  onPageSizeChange(size: number): void {
    this.pageSize = size;
    this.currentPage = 1;

    this.loadUsers();
  }

  handleAddUser(): void {
    this.formError = '';
    this.newUser = this.emptyUser();
    Modal.getOrCreateInstance('#addUserModal').show();
  }

  addUser(): void {
    this.formError = '';
    this.userService.createUser(this.newUser).subscribe({
      next: () => {
        this.closeModal();
        this.loadUsers();
      },
      error: (err) => {
        console.error('Failed to create user', err);
        if (err.status === 401) {
          this.closeModal();
          return;
        }
        this.formError = err.error?.message ?? 'Could not create the user.';
      },
    });
  }

  handleDeleteUser(row: any): void {
    const message =
      `Delete user "${row['User Id']}"? ` +
      'All their medicine entries will also be deleted. This cannot be undone.';
    if (!confirm(message)) {
      return;
    }

    this.userService.deleteUser(row.userIntId).subscribe({
      next: () => this.loadUsers(),
      error: (err) => {
        console.error('Failed to delete user', err);
        alert(err.error?.message ?? 'Could not delete the user.');
      },
    });
  }

  private closeModal(): void {
    (document.activeElement as HTMLElement)?.blur();
    Modal.getOrCreateInstance('#addUserModal').hide();
  }

  private emptyUser(): NewUser {
    return {
      userId: '',
      userName: '',
      userEmail: '',
      userPass: '',
      role: 'USER',
    };
  }
}
