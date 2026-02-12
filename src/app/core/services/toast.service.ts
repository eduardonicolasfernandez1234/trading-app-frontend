import {Injectable} from '@angular/core';
import {Subject} from 'rxjs';

export type ToastType = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: number;
  message: string;
  type: ToastType;
}

@Injectable({providedIn: 'root'})
export class ToastService {
  private readonly toast$ = new Subject<ToastMessage>();
  private idCounter = 0;

  readonly stream$ = this.toast$.asObservable();

  private emit(message: string, type: ToastType) {
    this.toast$.next({
      id: ++this.idCounter,
      message,
      type,
    });
  }

  success(message: string) {
    this.emit(message, 'success');
  }

  error(message: string) {
    this.emit(message, 'error');
  }

  info(message: string) {
    this.emit(message, 'info');
  }
}
