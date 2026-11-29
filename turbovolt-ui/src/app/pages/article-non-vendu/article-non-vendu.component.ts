import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule, registerLocaleData } from '@angular/common';
import { FormsModule } from '@angular/forms';
import localeFr from '@angular/common/locales/fr';
import {
  trigger,
  transition,
  style,
  animate,
  query,
  stagger,
} from '@angular/animations';

// Angular Material Modules & French Date Config
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  DateAdapter,
  MAT_DATE_FORMATS,
  MAT_DATE_LOCALE,
  MatNativeDateModule,
} from '@angular/material/core';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import {
  MatPaginator,
  MatPaginatorModule,
  PageEvent,
} from '@angular/material/paginator';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTooltipModule } from '@angular/material/tooltip';

import { ArticleNonVenduService } from '../../services/article-non-vendu.service';
import {
  ArticleNonVendu,
  ArticleNonVenduFilter,
} from '../../models/wms.models';

registerLocaleData(localeFr);

export const FRENCH_DATE_FORMATS = {
  parse: {
    dateInput: 'dd/MM/yyyy',
  },
  display: {
    dateInput: 'dd/MM/yyyy',
    monthYearLabel: 'MMM yyyy',
    dateA11yLabel: 'LL',
    monthYearA11yLabel: 'MMMM yyyy',
  },
};

@Component({
  selector: 'app-article-non-vendu',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatProgressBarModule,
    MatTooltipModule,
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'fr-FR' },
    { provide: MAT_DATE_FORMATS, useValue: FRENCH_DATE_FORMATS },
  ],
  templateUrl: './article-non-vendu.component.html',
  styleUrls: ['./article-non-vendu.component.css'],
  animations: [
    trigger('fadeSlideUp', [
      transition(':enter', [
        style({ opacity: 0, transform: 'translateY(14px)' }),
        animate(
          '340ms cubic-bezier(0.22, 1, 0.36, 1)',
          style({ opacity: 1, transform: 'translateY(0)' })
        ),
      ]),
    ]),
    trigger('staggerRows', [
      transition('* => *', [
        query(
          ':enter',
          [
            style({ opacity: 0, transform: 'translateY(8px)' }),
            stagger('45ms', [
              animate(
                '250ms cubic-bezier(0.22, 1, 0.36, 1)',
                style({ opacity: 1, transform: 'translateY(0)' })
              ),
            ]),
          ],
          { optional: true }
        ),
      ]),
    ]),
  ],
})
export class ArticleNonVenduComponent implements OnInit {
  @ViewChild(MatPaginator) paginator?: MatPaginator;

  articles: ArticleNonVendu[] = [];
  totalCount = 0;
  totalPages = 0;
  pageNumber = 1;
  pageSize = 10;
  pageSizeOptions = [5, 10, 20, 50];

  startDateObj: Date | null = null;
  endDateObj: Date | null = null;
  articleSearch = '';

  displayedColumns: string[] = [
    'idArticle',
    'refArticle',
    'designation',
    'prixAchat',
    'prixVenteHt',
    'margeUnitaireHt',
  ];

  loading = false;
  errorMessage = '';

  constructor(
    private articleNonVenduService: ArticleNonVenduService,
    private dateAdapter: DateAdapter<Date>
  ) {
    this.dateAdapter.setLocale('fr-FR');
  }

  ngOnInit(): void {
    this.setDefaultDates();
    this.search(true);
  }

  private setDefaultDates(): void {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const threeMonthsAgo = new Date(today);
    threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

    this.endDateObj = today;
    this.startDateObj = threeMonthsAgo;
  }

  private formatDateToIso(date: Date | null): string | undefined {
    if (!date || isNaN(date.getTime())) return undefined;
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  search(resetPage = false): void {
    if (resetPage) {
      this.pageNumber = 1;
      if (this.paginator) {
        this.paginator.pageIndex = 0;
      }
    }

    this.loading = true;
    this.errorMessage = '';

    const filter: ArticleNonVenduFilter = {
      dateDebut: this.formatDateToIso(this.startDateObj),
      dateFin: this.formatDateToIso(this.endDateObj),
      articleSearch: this.articleSearch,
      pageNumber: this.pageNumber,
      pageSize: this.pageSize,
    };

    this.articleNonVenduService.getArticlesNonVendus(filter).subscribe({
      next: (result) => {
        this.articles = result.items ?? [];
        this.totalCount = result.totalCount ?? 0;
        this.pageSize = result.pageSize > 0 ? result.pageSize : this.pageSize;
        this.totalPages =
          result.totalPages ??
          (this.pageSize > 0 ? Math.ceil(this.totalCount / this.pageSize) : 0);

        const maxPage = Math.max(1, this.totalPages || 1);
        const requestedPage = result.pageNumber > 0 ? result.pageNumber : this.pageNumber;
        this.pageNumber = Math.min(requestedPage, maxPage);

        if (this.paginator) {
          this.paginator.pageIndex = this.pageNumber - 1;
          this.paginator.pageSize = this.pageSize;
          this.paginator.length = this.totalCount;
        }

        this.loading = false;
      },
      error: (err) => {
        console.error('Erreur chargement articles non vendus:', err);
        this.errorMessage =
          'Impossible de charger la liste des articles non vendus.';
        this.loading = false;
      },
    });
  }

  onPageChange(event: PageEvent): void {
    const pageSizeChanged = event.pageSize !== this.pageSize;
    this.pageSize = event.pageSize;
    this.pageNumber = pageSizeChanged ? 1 : event.pageIndex + 1;
    this.search(false);
  }

  resetFilters(): void {
    this.setDefaultDates();
    this.articleSearch = '';
    this.search(true);
  }

  get totalStockValeurAchat(): number {
    return this.articles.reduce((sum, item) => sum + (item.prixAchat || 0), 0);
  }
}