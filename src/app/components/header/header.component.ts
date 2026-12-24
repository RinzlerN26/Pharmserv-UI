import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';
import { Router, RouterModule } from '@angular/router';
import { Store } from '@ngrx/store';
import { AppState } from '../../reducer';
import { revertUserDetails } from '../../actions/user.actions';
import { Observable } from 'rxjs';
@Component({
  selector: 'app-header',
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss',
})
export class HeaderComponent {
  userName$: Observable<string>;

  userEmail$: Observable<string>;

  constructor(
    private authService: AuthService,
    private router: Router,
    private store: Store<AppState>,
  ) {
    this.userName$ = this.store.select((state) => state.user.userName);
    this.userEmail$ = this.store.select((state) => state.user.userEmail);
  }

  ngOnInit() {
    this.isUserIdPresent();
  }

  isUserIdPresent(): boolean {
    if (sessionStorage.getItem('userId')) {
      return true;
    }
    return false;
  }

  isLoggedIn(): boolean {
    return !!this.authService.getToken();
  }

  canSeePharma(): boolean {
    return this.isLoggedIn() && !this.authService.isAdmin();
  }

  logout(event: Event) {
    event.preventDefault();
    sessionStorage.clear();
    this.store.dispatch(revertUserDetails());
    this.router.navigate(['/signin']);
  }
}
