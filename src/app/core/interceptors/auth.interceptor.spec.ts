import {
  HttpClient,
  provideHttpClient,
  withInterceptors,
} from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { provideStore } from '@ngrx/store';
import { reducers } from '../../reducer';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  const unauthorized = { status: 401, statusText: 'Unauthorized' };
  let http: HttpClient;
  let server: HttpTestingController;
  let router: jasmine.SpyObj<Router>;

  beforeEach(() => {
    router = jasmine.createSpyObj('Router', ['navigate']);
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideStore(reducers),
        { provide: Router, useValue: router },
      ],
    });
    http = TestBed.inject(HttpClient);
    server = TestBed.inject(HttpTestingController);
    sessionStorage.setItem('token', 'my-token');
  });

  afterEach(() => {
    server.verify();
    sessionStorage.clear();
  });

  it('should send the token', () => {
    http.get('/ms/pharma').subscribe();

    const request = server.expectOne('/ms/pharma').request;
    expect(request.headers.get('Authorization')).toBe('Bearer my-token');
  });

  it('should clear the session and open sign in on 401', () => {
    const failed = jasmine.createSpy('failed');
    http.get('/ms/pharma').subscribe({ error: failed });
    server.expectOne('/ms/pharma').flush(null, unauthorized);

    expect(sessionStorage.getItem('token')).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(['/signin']);
    expect(failed).toHaveBeenCalled();
  });

  it('should not redirect when the login itself fails', () => {
    http.post('/ms/auth/login', {}).subscribe({ error: () => {} });
    server.expectOne('/ms/auth/login').flush(null, unauthorized);

    expect(router.navigate).not.toHaveBeenCalled();
  });
});
