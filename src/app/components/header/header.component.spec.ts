import { provideHttpClient } from '@angular/common/http';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideStore, Store } from '@ngrx/store';
import { setUserDetails } from '../../actions/user.actions';
import { reducers } from '../../reducer';
import { HeaderComponent } from './header.component';

describe('HeaderComponent', () => {
  let fixture: ComponentFixture<HeaderComponent>;

  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({
      imports: [HeaderComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideStore(reducers),
      ],
    });
    fixture = TestBed.createComponent(HeaderComponent);
  });

  afterEach(() => sessionStorage.clear());

  it('should hide the medicine link when signed out', () => {
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).not.toContain('Pharmaceuticals');
  });

  it('should show the user name and sign out', () => {
    sessionStorage.setItem('token', 'token');
    sessionStorage.setItem('userId', 'alice');
    TestBed.inject(Store).dispatch(
      setUserDetails({ userName: 'Alice', userEmail: 'alice@example.com' }),
    );
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Welcome Alice');

    const navigate = spyOn(TestBed.inject(Router), 'navigate');
    fixture.nativeElement.querySelector('[title="Sign Out"]').click();

    expect(sessionStorage.getItem('token')).toBeNull();
    expect(navigate).toHaveBeenCalledWith(['/signin']);
  });
});
