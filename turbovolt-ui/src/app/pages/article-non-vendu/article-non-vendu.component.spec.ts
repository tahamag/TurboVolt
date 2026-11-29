import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArticleNonVenduComponent } from './article-non-vendu.component';

describe('ArticleNonVenduComponent', () => {
  let component: ArticleNonVenduComponent;
  let fixture: ComponentFixture<ArticleNonVenduComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ArticleNonVenduComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArticleNonVenduComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
