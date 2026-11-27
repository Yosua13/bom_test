import { Injectable } from '@angular/core';

// Trimmed version of the real MainConfigService (no login or tenant logic).
@Injectable({
  providedIn: 'root',
})
export class MainConfigService {
  API_URL = 'http://localhost:3000';

  company_id = 'TEST_COMPANY';
  site = 'MAIN';
  name = 'Test Engineer';

  // TODO (step C5): showSnackBarImage({ picture: 'success' | 'error', message }, duration)
  //   inject MatSnackBar and open a snackbar, message may be a string or array
  // TODO (step C5): confirmModal(message?): Promise<boolean>
  //   window.confirm is enough, or open a MatDialog
}
