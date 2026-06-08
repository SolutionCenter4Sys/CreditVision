import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'cv-alert',
  standalone: true,
  imports: [CommonModule, MatIconModule],
  template: `
    <div class="cv-alert" [class]="'cv-alert--' + type" role="alert" *ngIf="message">
      <mat-icon>{{ iconMap[type] }}</mat-icon>
      <span>{{ message }}</span>
    </div>
  `,
  styles: [`
    .cv-alert { display: flex; align-items: center; gap: 8px; padding: 10px 14px;
                border-radius: 8px; margin: 8px 0; font-size: 14px; }
    .cv-alert--error   { background: #fdecea; color: #c62828; border-left: 4px solid #c62828; }
    .cv-alert--success { background: #e8f5e9; color: #2e7d32; border-left: 4px solid #2e7d32; }
    .cv-alert--info    { background: #e3f2fd; color: #1565c0; border-left: 4px solid #1565c0; }
  `]
})
export class AlertComponent {
  @Input() type: 'error' | 'success' | 'info' = 'error';
  @Input() message = '';
  iconMap = { error: 'error_outline', success: 'check_circle_outline', info: 'info_outline' };
}
