import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { Task, CreateTaskRequest, Priority, TaskStatus, User } from '../../shared/models/models';

@Component({
  selector: 'app-tasks',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="tasks-page">
      <!-- Toolbar -->
      <div class="toolbar">
        <div class="search-box">
          <span class="search-icon">🔍</span>
          <input type="text" [(ngModel)]="filters.search" placeholder="Search tasks..."
                 (ngModelChange)="onFilterChange()" />
          <button *ngIf="filters.search" class="clear-btn" (click)="filters.search=''; onFilterChange()">×</button>
        </div>
        <div class="filters">
          <select [(ngModel)]="filters.priority" (ngModelChange)="onFilterChange()">
            <option value="All">All Priorities</option>
            <option value="High">🔴 High</option>
            <option value="Medium">🟡 Medium</option>
            <option value="Low">🟢 Low</option>
          </select>
          <select [(ngModel)]="filters.status" (ngModelChange)="onFilterChange()">
            <option value="All">All Statuses</option>
            <option value="Todo">Todo</option>
            <option value="InProgress">In Progress</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
        <button class="add-btn" (click)="openModal()">+ Add Task</button>
      </div>

      <!-- Admin badge -->
      <div *ngIf="user?.role === 'admin'" class="admin-banner">
        👑 Admin View — Showing tasks from all users
      </div>

      <!-- Loading skeleton -->
      <div *ngIf="loading" class="task-grid">
        <div *ngFor="let i of [1,2,3,4,5,6]" class="task-card skeleton-card"></div>
      </div>

      <!-- Empty state -->
      <div *ngIf="!loading && tasks.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>No tasks found</h3>
        <p>{{ filters.search || filters.priority !== 'All' || filters.status !== 'All' ? 'Try adjusting your filters.' : 'Create your first task to get started!' }}</p>
        <button class="add-btn" (click)="openModal()">+ Create Task</button>
      </div>

      <!-- Task Grid -->
      <div *ngIf="!loading && tasks.length > 0" class="task-grid">
        <div *ngFor="let task of tasks" class="task-card" [class]="'priority-' + task.Priority.toLowerCase()">
          <div class="task-card-header">
            <span class="priority-badge" [class]="'p-' + task.Priority.toLowerCase()">
              {{ getPriorityIcon(task.Priority) }} {{ task.Priority }}
            </span>
            <span class="status-badge" [class]="'s-' + task.Status.toLowerCase()">
              {{ getStatusLabel(task.Status) }}
            </span>
          </div>
          <h4 class="task-title">{{ task.Title }}</h4>
          <p class="task-desc" *ngIf="task.Description">{{ task.Description }}</p>
          <div class="task-meta">
            <span class="due-date" [class.overdue]="isOverdue(task)">
              📅 {{ formatDate(task.DueDate) }}
              <span *ngIf="isOverdue(task)" class="overdue-tag">Overdue</span>
            </span>
            <span *ngIf="user?.role === 'admin'" class="assigned-to">👤 {{ task.AssignedTo }}</span>
          </div>
          <div class="task-actions">
            <select class="status-select" [(ngModel)]="task.Status" (ngModelChange)="updateStatus(task, $event)">
              <option value="Todo">Todo</option>
              <option value="InProgress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
            <button class="icon-btn edit" (click)="openModal(task)" title="Edit">✏️</button>
            <button class="icon-btn delete" (click)="deleteTask(task)" title="Delete">🗑️</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" *ngIf="showModal" (click)="closeModal()">
      <div class="modal-box" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h3>{{ editTask ? 'Edit Task' : 'New Task' }}</h3>
          <button class="modal-close" (click)="closeModal()">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>Title <span class="required">*</span></label>
            <input type="text" [(ngModel)]="form.title" placeholder="Task title"
                   [class.input-error]="submitted && !form.title" />
            <span class="error-msg" *ngIf="submitted && !form.title">Title is required</span>
          </div>
          <div class="form-group">
            <label>Description</label>
            <textarea [(ngModel)]="form.description" placeholder="Task description" rows="3"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Priority <span class="required">*</span></label>
              <select [(ngModel)]="form.priority">
                <option value="Low">🟢 Low</option>
                <option value="Medium">🟡 Medium</option>
                <option value="High">🔴 High</option>
              </select>
            </div>
            <div class="form-group">
              <label>Status</label>
              <select [(ngModel)]="form.status">
                <option value="Todo">Todo</option>
                <option value="InProgress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>Due Date <span class="required">*</span></label>
            <input type="date" [(ngModel)]="form.dueDate"
                   [class.input-error]="submitted && !form.dueDate" />
            <span class="error-msg" *ngIf="submitted && !form.dueDate">Due date is required</span>
          </div>
        </div>
        <div class="modal-footer">
          <button class="cancel-btn" (click)="closeModal()">Cancel</button>
          <button class="save-btn" (click)="saveTask()" [disabled]="saving">
            <span *ngIf="saving" class="btn-spinner"></span>
            {{ saving ? 'Saving...' : (editTask ? 'Update Task' : 'Create Task') }}
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .tasks-page { position: relative; }
    .toolbar { display: flex; gap: 12px; margin-bottom: 20px; flex-wrap: wrap; align-items: center; }
    .search-box { display: flex; align-items: center; background: #fff; border: 2px solid #e2e8f0;
                  border-radius: 10px; padding: 0 12px; flex: 1; min-width: 200px; }
    .search-icon { font-size: 1rem; color: #94a3b8; }
    .search-box input { border: none; outline: none; padding: 10px 8px; flex: 1; font-size: 0.9rem; }
    .clear-btn { background: none; border: none; color: #94a3b8; cursor: pointer; font-size: 1.2rem; }
    .filters { display: flex; gap: 8px; }
    select { padding: 10px 12px; border: 2px solid #e2e8f0; border-radius: 10px; background: #fff;
             font-size: 0.88rem; outline: none; cursor: pointer; }
    select:focus { border-color: #6366f1; }
    .add-btn { background: #6366f1; color: #fff; border: none; padding: 10px 20px;
               border-radius: 10px; font-weight: 600; cursor: pointer; font-size: 0.9rem; white-space: nowrap; }
    .add-btn:hover { background: #4f46e5; }
    .admin-banner { background: #fef3c7; border: 1px solid #fcd34d; border-radius: 10px;
                    padding: 10px 16px; margin-bottom: 16px; color: #92400e; font-size: 0.88rem; }

    /* Task Grid */
    .task-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 16px; }
    .task-card { background: #fff; border-radius: 14px; padding: 20px;
                 box-shadow: 0 2px 8px rgba(0,0,0,0.06); border-top: 4px solid #e2e8f0; }
    .task-card.priority-high { border-top-color: #ef4444; }
    .task-card.priority-medium { border-top-color: #f59e0b; }
    .task-card.priority-low { border-top-color: #10b981; }
    .task-card-header { display: flex; justify-content: space-between; margin-bottom: 12px; }
    .priority-badge, .status-badge { font-size: 0.75rem; padding: 3px 10px; border-radius: 20px; font-weight: 600; }
    .p-high { background: #fee2e2; color: #dc2626; }
    .p-medium { background: #fef3c7; color: #d97706; }
    .p-low { background: #d1fae5; color: #059669; }
    .s-todo { background: #dbeafe; color: #1d4ed8; }
    .s-inprogress { background: #fef3c7; color: #d97706; }
    .s-completed { background: #d1fae5; color: #059669; }
    .task-title { margin: 0 0 8px; font-size: 1rem; font-weight: 700; color: #1e293b; }
    .task-desc { color: #64748b; font-size: 0.85rem; margin: 0 0 12px;
                 overflow: hidden; text-overflow: ellipsis; display: -webkit-box;
                 -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
    .task-meta { display: flex; justify-content: space-between; margin-bottom: 14px; flex-wrap: wrap; gap: 4px; }
    .due-date { font-size: 0.8rem; color: #64748b; }
    .due-date.overdue { color: #ef4444; }
    .overdue-tag { background: #fee2e2; color: #dc2626; font-size: 0.7rem;
                   padding: 1px 6px; border-radius: 20px; margin-left: 4px; }
    .assigned-to { font-size: 0.8rem; color: #94a3b8; }
    .task-actions { display: flex; align-items: center; gap: 8px; }
    .status-select { flex: 1; padding: 6px 8px; border: 1px solid #e2e8f0; border-radius: 8px;
                     font-size: 0.8rem; background: #f8fafc; cursor: pointer; }
    .icon-btn { background: none; border: 1px solid #e2e8f0; border-radius: 8px;
                padding: 6px 10px; cursor: pointer; font-size: 0.9rem; transition: all 0.2s; }
    .icon-btn.edit:hover { background: #ede9fe; border-color: #8b5cf6; }
    .icon-btn.delete:hover { background: #fee2e2; border-color: #ef4444; }

    /* Skeleton */
    .skeleton-card { height: 200px; background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
                     background-size: 200% 100%; animation: shimmer 1.2s infinite; border-radius: 14px; }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }

    /* Empty state */
    .empty-state { text-align: center; padding: 60px 20px; }
    .empty-icon { font-size: 4rem; margin-bottom: 16px; }
    .empty-state h3 { color: #1e293b; font-size: 1.3rem; margin-bottom: 8px; }
    .empty-state p { color: #64748b; margin-bottom: 20px; }

    /* Modal */
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.5);
                     display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 16px; }
    .modal-box { background: #fff; border-radius: 16px; width: 100%; max-width: 500px;
                 box-shadow: 0 20px 60px rgba(0,0,0,0.2); }
    .modal-header { display: flex; justify-content: space-between; align-items: center;
                    padding: 20px 24px; border-bottom: 1px solid #f1f5f9; }
    .modal-header h3 { margin: 0; font-size: 1.2rem; color: #1e293b; }
    .modal-close { background: none; border: none; font-size: 1.5rem; cursor: pointer;
                   color: #94a3b8; line-height: 1; }
    .modal-body { padding: 24px; }
    .form-group { margin-bottom: 18px; }
    label { display: block; font-weight: 600; color: #374151; margin-bottom: 6px; font-size: 0.88rem; }
    .required { color: #ef4444; }
    input[type=text], input[type=date], textarea, .modal-body select {
      width: 100%; padding: 10px 14px; border: 2px solid #e2e8f0; border-radius: 10px;
      font-size: 0.9rem; outline: none; transition: border 0.2s; box-sizing: border-box; }
    input:focus, textarea:focus, .modal-body select:focus { border-color: #6366f1; }
    input.input-error { border-color: #ef4444; }
    textarea { resize: vertical; }
    .form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .error-msg { color: #ef4444; font-size: 0.78rem; margin-top: 4px; display: block; }
    .modal-footer { display: flex; justify-content: flex-end; gap: 10px; padding: 16px 24px;
                    border-top: 1px solid #f1f5f9; }
    .cancel-btn { padding: 10px 20px; border: 2px solid #e2e8f0; background: #fff; border-radius: 10px;
                  cursor: pointer; font-weight: 600; color: #64748b; }
    .save-btn { padding: 10px 24px; background: #6366f1; color: #fff; border: none;
                border-radius: 10px; font-weight: 600; cursor: pointer; display: flex;
                align-items: center; gap: 8px; }
    .save-btn:hover:not(:disabled) { background: #4f46e5; }
    .save-btn:disabled { opacity: 0.7; cursor: not-allowed; }
    .btn-spinner { width: 16px; height: 16px; border: 2px solid rgba(255,255,255,0.4);
                   border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }

    @media (max-width: 600px) {
      .toolbar { flex-direction: column; }
      .search-box { width: 100%; }
      .filters { width: 100%; }
      .form-row { grid-template-columns: 1fr; }
    }
  `]
})
export class TasksComponent implements OnInit {
  tasks: Task[] = [];
  loading = false;
  showModal = false;
  editTask: Task | null = null;
  submitted = false;
  saving = false;
  user: User | null;

  filters = { search: '', priority: 'All', status: 'All' };
  form: CreateTaskRequest = { title: '', description: '', priority: 'Medium', dueDate: '', status: 'Todo' };

  private filterTimeout: any;

  constructor(
    private taskSvc: TaskService,
    private auth: AuthService,
    private toast: ToastService
  ) {
    this.user = this.auth.getUser();
  }

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.taskSvc.getAll(this.filters).subscribe({
      next: r => { this.tasks = r.data; this.loading = false; },
      error: () => { this.loading = false; this.toast.error('Failed to load tasks.'); }
    });
  }

  onFilterChange() {
    clearTimeout(this.filterTimeout);
    this.filterTimeout = setTimeout(() => this.load(), 400);
  }

  openModal(task?: Task) {
    this.submitted = false;
    this.editTask = task || null;
    if (task) {
      this.form = {
        title: task.Title,
        description: task.Description,
        priority: task.Priority,
        dueDate: task.DueDate.split('T')[0],
        status: task.Status
      };
    } else {
      this.form = { title: '', description: '', priority: 'Medium', dueDate: '', status: 'Todo' };
    }
    this.showModal = true;
  }

  closeModal() { this.showModal = false; this.editTask = null; }

  saveTask() {
    this.submitted = true;
    if (!this.form.title || !this.form.dueDate) return;
    this.saving = true;

    const obs = this.editTask
      ? this.taskSvc.update(this.editTask.Id, this.form)
      : this.taskSvc.create(this.form);

    obs.subscribe({
      next: () => {
        this.saving = false;
        this.toast.success(this.editTask ? 'Task updated successfully!' : 'Task created successfully!');
        this.closeModal();
        this.load();
      },
      error: () => { this.saving = false; this.toast.error('Failed to save task.'); }
    });
  }

  updateStatus(task: Task, status: TaskStatus) {
    this.taskSvc.update(task.Id, { status }).subscribe({
      next: () => this.toast.success('Status updated!'),
      error: () => this.toast.error('Failed to update status.')
    });
  }

  deleteTask(task: Task) {
    if (!confirm(`Delete "${task.Title}"?`)) return;
    this.taskSvc.delete(task.Id).subscribe({
      next: () => { this.toast.success('Task deleted.'); this.load(); },
      error: () => this.toast.error('Failed to delete task.')
    });
  }

  getPriorityIcon(p: string): string {
    return p === 'High' ? '🔴' : p === 'Medium' ? '🟡' : '🟢';
  }

  getStatusLabel(s: string): string {
    return s === 'InProgress' ? 'In Progress' : s;
  }

  formatDate(d: string): string {
    return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  isOverdue(task: Task): boolean {
    return task.Status !== 'Completed' && new Date(task.DueDate) < new Date();
  }
}
