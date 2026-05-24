import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="login-page">
      <div class="login-left">
        <div class="brand">
          <span class="brand-icon">📋</span>
          <h1>TaskDash</h1>
          <p>Manage your tasks efficiently with role-based access control.</p>
        </div>
        <div class="features">
          <div class="feature-item"><span></span> Create & manage tasks</div>
          <div class="feature-item"><span></span> Priority & status tracking</div>
          <div class="feature-item"><span></span> Admin oversight panel</div>
          <div class="feature-item"><span></span> Search & filter tasks</div>
        </div>
      </div>

      <div class="login-right">
        <div class="login-card">
          <h2>Welcome back</h2>
          <p class="subtitle">Sign in to your account</p>

          <div class="form-group">
            <label>Username</label>
            <input type="text" [(ngModel)]="username" placeholder="Enter username"
                   [class.input-error]="submitted && !username" (keyup.enter)="login()" />
            <span class="error-msg" *ngIf="submitted && !username">Username is required</span>
          </div>

          <div class="form-group">
            <label>Password</label>
            <div class="password-wrap">
              <input [type]="showPass ? 'text' : 'password'" [(ngModel)]="password"
                     placeholder="Enter password" [class.input-error]="submitted && !password"
                     (keyup.enter)="login()" />
              <button class="eye-btn" (click)="showPass = !showPass">{{ showPass ? '🙈' : '👁️' }}</button>
            </div>
            <span class="error-msg" *ngIf="submitted && !password">Password is required</span>
          </div>

          <div class="error-alert" *ngIf="error">{{ error }}</div>

          <button class="login-btn" (click)="login()" [disabled]="loading">
            <span *ngIf="loading" class="spinner"></span>
            {{ loading ? 'Signing in...' : 'Sign In' }}
          </button>

          <div class="credentials-hint">
            <p><strong>Sample Credentials:</strong></p>
           <div class="cred-row" (click)="fillAdmin()">👑 Admin: <code>admin / Admin&#64;123</code></div>
<div class="cred-row" (click)="fillUser()">👤 User: <code>john / Vijay&#64;123</code></div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-page { display: flex; min-height: 100vh; }
    .login-left { flex: 1; background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
                  color: #fff; display: flex; flex-direction: column; justify-content: center;
                  padding: 60px; }
    .brand { margin-bottom: 48px; }
    .brand-icon { font-size: 3rem; }
    .brand h1 { font-size: 2.5rem; font-weight: 800; margin: 8px 0; }
    .brand p { font-size: 1.1rem; opacity: 0.85; }
    .features { display: flex; flex-direction: column; gap: 16px; }
    .feature-item { display: flex; align-items: center; gap: 12px; font-size: 1rem; opacity: 0.9; }
    .login-right { width: 480px; display: flex; align-items: center; justify-content: center;
                   background: #f8fafc; padding: 40px; }
    .login-card { width: 100%; max-width: 380px; }
    .login-card h2 { font-size: 1.8rem; font-weight: 700; color: #1e293b; margin-bottom: 6px; }
    .subtitle { color: #64748b; margin-bottom: 32px; }
    .form-group { margin-bottom: 20px; }
    label { display: block; font-weight: 600; color: #374151; margin-bottom: 6px; font-size: 0.9rem; }
    input { width: 100%; padding: 12px 16px; border: 2px solid #e2e8f0; border-radius: 10px;
            font-size: 0.95rem; outline: none; transition: border 0.2s; box-sizing: border-box; }
    input:focus { border-color: #6366f1; }
    input.input-error { border-color: #ef4444; }
    .password-wrap { position: relative; }
    .password-wrap input { padding-right: 48px; }
    .eye-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%);
               background: none; border: none; cursor: pointer; font-size: 1.1rem; }
    .error-msg { color: #ef4444; font-size: 0.8rem; margin-top: 4px; display: block; }
    .error-alert { background: #fef2f2; border: 1px solid #fecaca; color: #dc2626;
                   padding: 10px 14px; border-radius: 8px; font-size: 0.88rem; margin-bottom: 16px; }
    .login-btn { width: 100%; padding: 13px; background: #6366f1; color: #fff; border: none;
                 border-radius: 10px; font-size: 1rem; font-weight: 600; cursor: pointer;
                 transition: background 0.2s; display: flex; align-items: center; justify-content: center; gap: 8px; }
    .login-btn:hover:not(:disabled) { background: #4f46e5; }
    .login-btn:disabled { opacity: 0.7; cursor: not-allowed; }
    .spinner { width: 18px; height: 18px; border: 2px solid rgba(255,255,255,0.4);
               border-top-color: #fff; border-radius: 50%; animation: spin 0.7s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .credentials-hint { margin-top: 24px; padding: 14px; background: #f1f5f9; border-radius: 10px; font-size: 0.85rem; }
    .credentials-hint p { margin: 0 0 8px; color: #475569; }
    .cred-row { padding: 6px 0; color: #64748b; cursor: pointer; border-radius: 4px; }
    .cred-row:hover { color: #6366f1; }
    code { background: #e2e8f0; padding: 2px 6px; border-radius: 4px; }
    @media (max-width: 768px) {
      .login-left { display: none; }
      .login-right { width: 100%; padding: 24px; }
    }
  `]
})
export class LoginComponent {
  username = '';
  password = '';
  showPass = false;
  loading = false;
  submitted = false;
  error = '';

  constructor(private auth: AuthService, private router: Router, private toast: ToastService) {
    if (this.auth.isLoggedIn()) this.router.navigate(['/dashboard']);
  }

  fillAdmin() { this.username = 'admin'; this.password = 'Admin@123'; }
  fillUser() { this.username = 'john'; this.password = 'John@123'; }

  login() {
    this.submitted = true;
    this.error = '';
    if (!this.username || !this.password) return;

    this.loading = true;
    this.auth.login(this.username, this.password).subscribe({
      next: res => {
        this.loading = false;
        if (res.success) {
          this.toast.success(`Welcome back, ${res.data.user.name}!`);
          this.router.navigate(['/dashboard']);
        } else {
          this.error = res.message;
        }
      },
      error: () => { this.loading = false; this.error = 'Login failed. Please try again.'; }
    });
  }
}
