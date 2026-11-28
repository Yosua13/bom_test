import { Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

// Trimmed version of the real MainConfigService (no login or tenant logic).
@Injectable({
  providedIn: 'root',
})
export class MainConfigService {
  API_URL = 'http://localhost:3000';

  company_id = 'TEST_COMPANY';
  site = 'MAIN';
  name = 'Test Engineer';

  constructor(private snackBar: MatSnackBar) { }

  showSnackBarImage(
    payload: { picture: 'success' | 'error'; message: string | string[] },
    duration = 3000
  ): void {
    const text = Array.isArray(payload.message)
      ? payload.message.join(', ')
      : String(payload.message || '');

    const panelClass = payload.picture === 'error' ? ['snack-error'] : ['snack-success'];

    this.snackBar.open(text, 'Close', {
      duration,
      panelClass,
      horizontalPosition: 'end',
      verticalPosition: 'top',
    });
  }

  confirmModal(message = 'Are you sure you want to proceed?'): Promise<boolean> {
    return Promise.resolve(window.confirm(message));
  }
}