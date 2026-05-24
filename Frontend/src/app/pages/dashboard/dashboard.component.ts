import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { TaskService } from '../../core/services/task.service';
import { AuthService } from '../../core/services/auth.service';
import { TaskStats, User } from '../../shared/models/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="dashboard">
      <!-- Welcome Banner -->
      <div class="welcome-banner">
        <div>
          <h2>Good {{ getGreeting() }}, {{ user?.name }}! 👋</h2>
          <p>Here's what's happening with your tasks today.</p>
        </div>
        <a routerLink="/tasks" class="new-task-btn">+ New Task</a>
      </div>

      <!-- Loading -->
      <div *ngIf="loading" class="stats-grid">
        <div *ngFor="let i of [1,2,3,4,5]" class="stat-card skeleton"></div>
      </div>

      <!-- Stats -->
      <div *ngIf="!loading && stats" class="stats-grid">
        <div class="stat-card total">
          <div class="stat-icon">📋</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.total }}</div>
            <div class="stat-label">Total Tasks</div>
          </div>
        </div>
        <div class="stat-card todo">
          <div class="stat-icon">🔵</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.todo }}</div>
            <div class="stat-label">To Do</div>
          </div>
        </div>
        <div class="stat-card progress">
          <div class="stat-icon">🟡</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.inProgress }}</div>
            <div class="stat-label">In Progress</div>
          </div>
        </div>
        <div class="stat-card completed">
          <div class="stat-icon">🟢</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.completed }}</div>
            <div class="stat-label">Completed</div>
          </div>
        </div>
        <div class="stat-card high">
          <div class="stat-icon">🔴</div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.highPriority }}</div>
            <div class="stat-label">High Priority</div>
          </div>
        </div>
      </div>

      <!-- Progress Bar -->
      <div *ngIf="!loading && stats" class="progress-section">
        <div class="section-header">
          <h3>Overall Progress</h3>
          <span>{{ getCompletionPercent() }}% Complete</span>
        </div>
        <div class="progress-bar-wrap">
          <div class="progress-bar-fill" [style.width]="getCompletionPercent() + '%'"></div>
        </div>
      </div>

      <!-- Admin notice -->
      <div *ngIf="user?.role === 'admin'" class="admin-notice">
        👑 You are viewing stats for <strong>all users</strong> as an Admin.
      </div>
    </div>
  `,
  styles: [`
    .dashboard { max-width: 1000px; }
    .welcome-banner { background: linear-gradient(135deg, #6366f1, #8b5cf6); color: #fff;
                      border-radius: 16px; padding: 28px 32px; display: flex; align-items: center;
                      justify-content: space-between; margin-bottom: 28px; }
    .welcome-banner h2 { margin: 0 0 6px; font-size: 1.5rem; }
    .welcome-banner p { margin: 0; opacity: 0.85; }
    .new-task-btn { background: #fff; color: #6366f1; padding: 10px 20px; border-radius: 10px;
                    font-weight: 600; text-decoration: none; font-size: 0.9rem; white-space: nowrap; }
    .stats-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
                  gap: 16px; margin-bottom: 28px; }
    .stat-card { background: #fff; border-radius: 14px; padding: 20px; display: flex;
                 align-items: center; gap: 16px; box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .stat-icon { font-size: 2rem; }
    .stat-value { font-size: 1.8rem; font-weight: 800; color: #1e293b; line-height: 1; }
    .stat-label { font-size: 0.8rem; color: #64748b; margin-top: 4px; }
    .stat-card.total { border-left: 4px solid #6366f1; }
    .stat-card.todo { border-left: 4px solid #3b82f6; }
    .stat-card.progress { border-left: 4px solid #f59e0b; }
    .stat-card.completed { border-left: 4px solid #10b981; }
    .stat-card.high { border-left: 4px solid #ef4444; }
    .skeleton { height: 90px; background: linear-gradient(90deg, #f1f5f9 25%, #e2e8f0 50%, #f1f5f9 75%);
                background-size: 200% 100%; animation: shimmer 1.2s infinite; border-radius: 14px; }
    @keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }
    .progress-section { background: #fff; border-radius: 14px; padding: 24px; margin-bottom: 20px;
                        box-shadow: 0 2px 8px rgba(0,0,0,0.06); }
    .section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 14px; }
    .section-header h3 { margin: 0; font-size: 1rem; color: #1e293b; }
    .section-header span { color: #6366f1; font-weight: 600; }
    .progress-bar-wrap { background: #f1f5f9; border-radius: 999px; height: 12px; overflow: hidden; }
    .progress-bar-fill { background: linear-gradient(90deg, #6366f1, #10b981); height: 100%;
                         border-radius: 999px; transition: width 0.8s ease; }
    .admin-notice { background: #fef3c7; border: 1px solid #fcd34d; border-radius: 10px;
                    padding: 12px 16px; color: #92400e; font-size: 0.88rem; }
    @media (max-width: 600px) {
      .welcome-banner { flex-direction: column; gap: 16px; }
      .stats-grid { grid-template-columns: repeat(2, 1fr); }
    }
  `]
})
export class DashboardComponent implements OnInit {
  stats: TaskStats | null = null;
  loading = true;
  user: User | null;

  constructor(private taskSvc: TaskService, private auth: AuthService) {
    this.user = this.auth.getUser();
  }

  ngOnInit() {
    this.taskSvc.getStats().subscribe({
      next: r => { this.stats = r.data; this.loading = false; },
      error: () => this.loading = false
    });
  }

  getGreeting(): string {
    const h = new Date().getHours();
    if (h < 12) return 'morning';
    if (h < 17) return 'afternoon';
    return 'evening';
  }

  getCompletionPercent(): number {
    if (!this.stats || this.stats.total === 0) return 0;
    return Math.round((this.stats.completed / this.stats.total) * 100);
  }
}
