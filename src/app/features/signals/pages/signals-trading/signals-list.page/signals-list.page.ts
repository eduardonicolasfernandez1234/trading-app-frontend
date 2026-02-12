import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {DatePipe} from '@angular/common';
import {Subject} from 'rxjs';
import {debounceTime} from 'rxjs/operators';

import {TradingSignal} from '@/app/features/signals/models/trading-signal.model';
import {TradingSignalService} from '@/app/features/signals/services/trading-signal.service';
import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';

@Component({
  selector: 'app-signals-list.page',
  standalone: true,
  templateUrl: './signals-list.page.html',
  imports: [DatePipe],
})
export class SignalsListPage implements OnInit {

  // ================= State
  public loading: WritableSignal<boolean> = signal(false);
  public signals: WritableSignal<TradingSignal[]> = signal([]);
  public total: WritableSignal<number> = signal(0);

  public page = signal(1);
  public pageSize = signal(20);

  public ordering = signal<string | null>(null);
  public search = signal('');

  private search$ = new Subject<string>();
  private readonly _DEBOUNCE_TIME = 500;

  constructor(
    private tradingSignalService: TradingSignalService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {
  }

  ngOnInit(): void {
    this.loadSignals();

    this.search$
      .pipe(debounceTime(this._DEBOUNCE_TIME))
      .subscribe(value => {
        this.page.set(1);
        this.search.set(value);
        this.loadSignals();
      });
  }

  // ================= Data
  loadSignals(): void {
    this.loading.set(true);

    const params: any = {
      page: this.page(),
      page_size: this.pageSize(),
    };

    if (this.search()) {
      params.search = this.search();
    }

    if (this.ordering()) {
      params.ordering = this.ordering();
    }

    this.tradingSignalService.list(params).subscribe({
      next: (res) => {
        this.signals.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load trading signals');
      },
    });
  }

  // ================= Navigation
  onCreate(): void {
    this.router.navigate(['/signals/trading/new']);
  }

  onEdit(signal: TradingSignal): void {
    this.router.navigate(['/signals', signal.id, 'edit']);
  }

  // ================= Delete
  onDelete(signal: TradingSignal): void {
    this.confirm
      .open({
        title: 'Delete Trading Signal',
        message: `This will permanently delete the signal for ${signal.asset}.`,
        confirmText: 'Delete',
        confirmType: 'error',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.tradingSignalService.delete(signal.id).subscribe({
          next: () => {
            this.toast.success('Trading signal deleted');
            this.loadSignals();
          },
          error: () => {
            this.toast.error('Failed to delete trading signal');
          },
        });
      });
  }

  // ================= Search / Ordering / Pagination
  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  toggleOrdering(field: string): void {
    const current = this.ordering();

    if (current === field) {
      this.ordering.set(`-${field}`);
    } else if (current === `-${field}`) {
      this.ordering.set(null);
    } else {
      this.ordering.set(field);
    }

    this.loadSignals();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadSignals();
  }

  protected readonly Math = Math;
}
