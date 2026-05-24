import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Task, TaskStats, CreateTaskRequest, TaskFilter } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class TaskService {
  private url = `${environment.apiUrl}/tasks`;

  constructor(private http: HttpClient) {}

  getAll(filters?: Partial<TaskFilter>): Observable<ApiResponse<Task[]>> {
    let params = new HttpParams();
    if (filters?.search) params = params.set('search', filters.search);
    if (filters?.priority && filters.priority !== 'All') params = params.set('priority', filters.priority);
    if (filters?.status && filters.status !== 'All') params = params.set('status', filters.status);
    return this.http.get<ApiResponse<Task[]>>(this.url, { params });
  }

  getById(id: number): Observable<ApiResponse<Task>> {
    return this.http.get<ApiResponse<Task>>(`${this.url}/${id}`);
  }

  create(req: CreateTaskRequest): Observable<ApiResponse<Task>> {
    return this.http.post<ApiResponse<Task>>(this.url, req);
  }

  update(id: number, req: Partial<CreateTaskRequest>): Observable<ApiResponse<Task>> {
    return this.http.put<ApiResponse<Task>>(`${this.url}/${id}`, req);
  }

  delete(id: number): Observable<ApiResponse<null>> {
    return this.http.delete<ApiResponse<null>>(`${this.url}/${id}`);
  }

  getStats(): Observable<ApiResponse<TaskStats>> {
    return this.http.get<ApiResponse<TaskStats>>(`${this.url}/stats`);
  }
}
