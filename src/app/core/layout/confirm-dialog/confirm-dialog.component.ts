import {Component, effect, signal} from '@angular/core';
import {ConfirmDialogOptions, ConfirmDialogService,} from '@/app/core/services/confirm-dialog.service';
import {Subject} from 'rxjs';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  templateUrl: './confirm-dialog.component.html',
})
export class ConfirmDialogComponent {

  visible = signal(false);
  options = signal<ConfirmDialogOptions | null>(null);

  private response$: Subject<boolean> | null = null;

  constructor(private confirm: ConfirmDialogService) {
    effect(() => {
      this.confirm.stream$.subscribe(({options, response$}) => {
        this.options.set(options);
        this.response$ = response$;
        this.visible.set(true);
      });
    });
  }

  cancel(): void {
    this.response$?.next(false);
    this.close();
  }

  confirmAction(): void {
    this.response$?.next(true);
    this.close();
  }

  private close(): void {
    this.visible.set(false);
    this.options.set(null);
    this.response$?.complete();
    this.response$ = null;
  }
}
