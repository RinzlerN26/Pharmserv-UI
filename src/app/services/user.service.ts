import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface UserDetails {
  id: number;
  userId: string;
  userName: string;
  userEmail: string;
}

export interface NewUser {
  userId: string;
  userName: string;
  userEmail: string;
  userPass: string;
  role: 'USER' | 'ADMIN';
}

@Injectable({
  providedIn: 'root',
})
export class UserService {
  private apiUrl = `${environment.apiUrl}/user`;

  constructor(private http: HttpClient) {}

  getUserDetails(userStringId: String | null): Observable<UserDetails> {
    return this.http.get<UserDetails>(
      `${this.apiUrl}/get-user-details/${userStringId}`,
    );
  }
  getAllUsers(page: number, size: number, search?: string): Observable<any> {
    let params: any = {
      page,
      size,
    };

    if (search?.trim()) {
      params.search = search.trim();
    }

    return this.http.get<any>(`${this.apiUrl}/get-all-users`, { params });
  }

  createUser(user: NewUser): Observable<any> {
    return this.http.post(`${environment.apiUrl}/admin/users`, user);
  }

  deleteUser(userIntId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/delete-user/${userIntId}`);
  }
}
