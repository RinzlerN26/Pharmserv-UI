import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { UserService } from './user.service';

describe('UserService', () => {
  it('should load the details of one user', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const server = TestBed.inject(HttpTestingController);
    const received = jasmine.createSpy('received');

    TestBed.inject(UserService).getUserDetails('alice').subscribe(received);
    server
      .expectOne((request) => request.url.endsWith('/get-user-details/alice'))
      .flush({ userName: 'Alice' });

    expect(received).toHaveBeenCalledOnceWith({ userName: 'Alice' });
  });
});
