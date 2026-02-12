import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {Subject} from 'rxjs';
import {debounceTime} from 'rxjs/operators';

import {SignalProvider} from '@/app/features/signals/models/signal-provider.model';
import {SignalProviderService} from '@/app/features/signals/services/signal-provider.service';
import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';

@Component({
  selector: 'app-signals-provider-list.page',
  standalone: true,
  templateUrl: './signals-providers-list.page.html',
})
export class SignalsProviderListPage implements OnInit {

  loading: WritableSignal<boolean> = signal(false);
  ordering: WritableSignal<string | null> = signal(null);
  page: WritableSignal<number> = signal(1);
  pageSize: WritableSignal<number> = signal(10);
  search: WritableSignal<string | null> = signal(null);

  providers: WritableSignal<SignalProvider[]> = signal([]);
  total: WritableSignal<number> = signal(0);

  protected readonly Math = Math;

  private search$ = new Subject<string>();
  private readonly _DEBOUNCE_TIME = 500;

  constructor(
    private providerService: SignalProviderService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {
  }

  ngOnInit(): void {
    this.loadProviders();

    this.search$
      .pipe(debounceTime(this._DEBOUNCE_TIME))
      .subscribe(value => {
        this.search.set(value);
        this.loadProviders();
      });
  }

  loadProviders(): void {
    this.loading.set(true);

    const params: any = {
      limit: this.pageSize(),
      offset: (this.page() - 1) * this.pageSize(),
    };

    if (this.search()) params.search = this.search();
    if (this.ordering()) params.ordering = this.ordering();

    this.providerService.list(params).subscribe({
      next: res => {
        this.providers.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load signal providers');
      }
    });
  }

  onCreate(): void {
    this.router.navigate(['/signals/providers/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/signals/providers', id]);
  }

  onDelete(id: number): void {
    this.confirm.open({
      title: 'Delete Signal Provider',
      message: 'This action will permanently delete the provider.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;

      this.providerService.delete(id).subscribe({
        next: () => {
          this.toast.success('Signal provider deleted');
          this.loadProviders();
        }
      });
    });
  }

  onSearch(value: string): void {
    this.page.set(1);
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

    this.loadProviders();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadProviders();
  }
}
