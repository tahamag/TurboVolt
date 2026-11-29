import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../environments/environment';
import {
  ArticleNonVendu,
  ArticleNonVenduFilter,
  PagedResult,
} from '../models/wms.models';

@Injectable({
  providedIn: 'root',
})
export class ArticleNonVenduService {
  private readonly apiUrl = `${environment.apiUrl}/ArticleNonVendu`;

  constructor(private http: HttpClient) {}

  getArticlesNonVendus(
    filter: ArticleNonVenduFilter = {}
  ): Observable<PagedResult<ArticleNonVendu>> {
    let params = new HttpParams()
      .set('pageNumber', String(filter.pageNumber ?? 1))
      .set('pageSize', String(filter.pageSize ?? 10));

    if (filter.dateDebut) {
      params = params.set('dateDebut', filter.dateDebut);
    }
    if (filter.dateFin) {
      params = params.set('dateFin', filter.dateFin);
    }
    if (filter.articleSearch && filter.articleSearch.trim().length > 0) {
      params = params.set('articleSearch', filter.articleSearch.trim());
    }

    return this.http.get<PagedResult<ArticleNonVendu>>(this.apiUrl, { params });
  }
}