import { TestBed } from '@angular/core/testing';

import { ArticleNonVenduService } from './article-non-vendu.service';

describe('ArticleNonVenduService', () => {
  let service: ArticleNonVenduService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ArticleNonVenduService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
