import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { DashboardData } from '../models/dashboard';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly apiUrl = 'http://localhost:8080/api/dashboard';

  constructor(private http: HttpClient) {}

  getDashboard(days: 7 | 30): Observable<DashboardData> {
    const params = new HttpParams().set('days', days);
    return this.http.get<DashboardData>(this.apiUrl, { params });
  }
}
