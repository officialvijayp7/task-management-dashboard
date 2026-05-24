import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="toast-container">
      <div *ngFor="let t of (toastSvc.toasts | async)" class="toast-item toast-{{t.type}}">
        <span class="toast-icon">
          {{ t.type === 'success' ? '✅' : t.type === 'error' ? '❌' : t.type === 'warning' ? '⚠️' : 'ℹ️' }}
        </span>
        {{ t.message }}
        <button class="toast-close" (click)="toastSvc.remove(t.id)">×</button>
      </div>
    </div>
  `,
  styles: [`
    .toast-container { position: fixed; top: 20px; right: 20px; z-index: 9999; display: flex; flex-direction: column; gap: 10px; }
    .toast-item { display: flex; align-items: center; gap: 10px; padding: 14px 18px; border-radius: 10px;
                  min-width: 280px; max-width: 380px; font-size: 0.9rem; font-weight: 500;
                  box-shadow: 0 4px 20px rgba(0,0,0,0.15); animation: slideIn 0.3s ease; color: #fff; }
    .toast-success { background: #10b981; }
    .toast-error   { background: #ef4444; }
    .toast-warning { background: #f59e0b; }
    .toast-info    { background: #3b82f6; }
    .toast-close { margin-left: auto; background: none; border: none; color: #fff; font-size: 1.2rem; cursor: pointer; }
    @keyframes slideIn { from { transform: translateX(100%); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
  `]
})
export class ToastComponent {
  constructor(public toastSvc: ToastService) {}
}
