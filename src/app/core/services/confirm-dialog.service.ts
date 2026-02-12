import {Injectable} from '@angular/core';
import {Subject} from 'rxjs';

export type ConfirmType = 'default' | 'error';

export interface ConfirmDialogOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  confirmType?: ConfirmType;
}

@Injectable({providedIn: 'root'})
export class ConfirmDialogService {

  private readonly dialog$ = new Subject<{
    options: ConfirmDialogOptions;
    response$: Subject<boolean>;
  }>();

  readonly stream$ = this.dialog$.asObservable();

  open(options: ConfirmDialogOptions) {
    const response$ = new Subject<boolean>();

    this.dialog$.next({
      options: {
        confirmText: 'Confirm',
        cancelText: 'Cancel',
        confirmType: 'default',
        ...options,
      },
      response$,
    });

    return response$.asObservable();
  }
}
