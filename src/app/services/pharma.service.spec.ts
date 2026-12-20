import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { PharmaService } from './pharma.service';

describe('PharmaService', () => {
  let service: PharmaService;
  let server: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(PharmaService);
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  function requestedParams() {
    return server
      .expectOne((request) => request.url.endsWith('/get-user-pharma-entries'))
      .request.params.toString();
  }

  it('should send the trimmed search text', () => {
    service.getPharmaEntries(2, 10, '  para ').subscribe();

    expect(requestedParams()).toBe('page=2&size=10&search=para');
  });

  it('should leave out an empty search', () => {
    service.getPharmaEntries(1, 10, '   ').subscribe();

    expect(requestedParams()).toBe('page=1&size=10');
  });
});
