import { Component } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../core/services/auth.service';
import { User } from '../shared/models/models';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, CommonModule],
  template: `
    <div class="app-shell">
      <!-- Sidebar -->
      <aside class="sidebar" [class.collapsed]="sidebarCollapsed">
        <div class="sidebar-header">
          <div class="logo-wrap">
            <span class="logo-icon">📋</span>
            <span class="logo-text" *ngIf="!sidebarCollapsed">TaskDash</span>
          </div>
          <button class="collapse-btn" (click)="sidebarCollapsed = !sidebarCollapsed">
            {{ sidebarCollapsed ? '→' : '←' }}
          </button>
        </div>

        <div class="user-info" *ngIf="!sidebarCollapsed">
          <div class="avatar">{{ user?.name?.charAt(0) }}</div>
          <div>
            <div class="user-name">{{ user?.name }}</div>
            <span class="role-badge" [class.admin]="user?.role === 'admin'">
              {{ user?.role === 'admin' ? '👑 Admin' : '👤 User' }}
            </span>
          </div>
        </div>

        <nav class="sidebar-nav">
          <a routerLink="/dashboard" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">🏠</span>
            <span class="nav-label" *ngIf="!sidebarCollapsed">Dashboard</span>
          </a>
          <a routerLink="/tasks" routerLinkActive="active" class="nav-item">
            <span class="nav-icon">✅</span>
            <span class="nav-label" *ngIf="!sidebarCollapsed">My Tasks</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <button class="logout-btn" (click)="logout()">
            <span>🚪</span>
            <span *ngIf="!sidebarCollapsed">Logout</span>
          </button>
        </div>
      </aside>

      <!-- Main -->
      <main class="main-area">
        <header class="top-header">
          <div class="header-title">
            <h1>{{ getPageTitle() }}</h1>
          </div>
          <div class="header-right">
            <span class="welcome-text">Welcome, <strong>{{ user?.name }}</strong></span>
          </div>
        </header>
        <div class="page-content">
          <router-outlet />
        </div>
      </main>
    </div>
  `,
  styles: [`
    .app-shell { display: flex; min-height: 100vh; background: #f1f5f9; }

    /* Sidebar */
    .sidebar { width: 240px; background: #1e293b; color: #cbd5e1; display: flex; flex-direction: column;
               transition: width 0.3s ease; flex-shrink: 0; }
    .sidebar.collapsed { width: 64px; }
    .sidebar-header { display: flex; align-items: center; justify-content: space-between;
                      padding: 20px 16px; border-bottom: 1px solid #334155; }
    .logo-wrap { display: flex; align-items: center; gap: 10px; }
    .logo-icon { font-size: 1.5rem; }
    .logo-text { font-size: 1.2rem; font-weight: 700; color: #f8fafc; }
    .collapse-btn { background: #334155; border: none; color: #94a3b8; border-radius: 6px;
                    padding: 4px 8px; cursor: pointer; }
    .user-info { display: flex; align-items: center; gap: 12px; padding: 16px;
                 border-bottom: 1px solid #334155; }
    .avatar { width: 40px; height: 40px; background: #6366f1; border-radius: 50%;
              display: flex; align-items: center; justify-content: center;
              color: #fff; font-weight: 700; font-size: 1.1rem; flex-shrink: 0; }
    .user-name { font-weight: 600; color: #f1f5f9; font-size: 0.9rem; }
    .role-badge { font-size: 0.72rem; padding: 2px 8px; border-radius: 20px;
                  background: #334155; color: #94a3b8; }
    .role-badge.admin { background: #fef3c7; color: #92400e; }
    .sidebar-nav { flex: 1; padding: 16px 8px; display: flex; flex-direction: column; gap: 4px; }
    .nav-item { display: flex; align-items: center; gap: 12px; padding: 10px 12px;
                border-radius: 8px; color: #94a3b8; text-decoration: none;
                transition: all 0.2s; font-size: 0.9rem; }
    .nav-item:hover { background: #334155; color: #f1f5f9; }
    .nav-item.active { background: #6366f1; color: #fff; }
    .nav-icon { font-size: 1.1rem; flex-shrink: 0; }
    .sidebar-footer { padding: 16px; border-top: 1px solid #334155; }
    .logout-btn { display: flex; align-items: center; gap: 10px; background: none; border: none;
                  color: #f87171; cursor: pointer; font-size: 0.9rem; padding: 8px 12px;
                  border-radius: 8px; width: 100%; transition: background 0.2s; }
    .logout-btn:hover { background: #334155; }

    /* Main area */
    .main-area { flex: 1; display: flex; flex-direction: column; overflow: hidden; }
    .top-header { background: #fff; padding: 16px 28px; display: flex; align-items: center;
                  justify-content: space-between; border-bottom: 1px solid #e2e8f0;
                  box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
    .top-header h1 { margin: 0; font-size: 1.3rem; font-weight: 700; color: #1e293b; }
    .welcome-text { color: #64748b; font-size: 0.9rem; }
    .page-content { padding: 28px; flex: 1; overflow-y: auto; }

    /* Responsive */
    @media (max-width: 768px) {
      .sidebar { width: 64px; }
      .logo-text, .nav-label, .user-info, .sidebar-footer span:last-child { display: none; }
      .page-content { padding: 16px; }
    }
  `]
})
export class MainLayoutComponent {
  sidebarCollapsed = false;
  user: User | null;

  constructor(private auth: AuthService, private router: Router) {
    this.user = this.auth.getUser();
  }

  logout() { this.auth.logout(); this.router.navigate(['/login']); }

  getPageTitle(): string {
    const url = this.router.url;
    if (url.includes('dashboard')) return 'Dashboard';
    if (url.includes('tasks')) return 'Tasks';
    return 'TaskDash';
  }
}
