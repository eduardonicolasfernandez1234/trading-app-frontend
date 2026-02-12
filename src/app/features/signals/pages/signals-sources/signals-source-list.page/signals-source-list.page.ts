import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {SignalSource} from '@/app/features/signals/models/signal-source.model';
import {SignalSourceService} from '@/app/features/signals/services/signal-source.service';
import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';
import {Subject} from 'rxjs';
import {debounceTime} from 'rxjs/operators';

@Component({
  selector: 'app-signals-source-list.page',
  standalone: true,
  templateUrl: './signals-source-list.page.html',
})
export class SignalsSourceListPage implements OnInit {

  public loading: WritableSignal<boolean> = signal(false);
  public ordering: WritableSignal<string | null> = signal(null);
  public page: WritableSignal<number> = signal(1);
  public pageSize: WritableSignal<number> = signal(10);
  public search: WritableSignal<string | null> = signal(null);
  public sources: WritableSignal<SignalSource[]> = signal([]);
  public total: WritableSignal<number> = signal(0)

  protected readonly Math = Math;

  private readonly _DEBOUNCE_TIME: number = 500;

  private search$: Subject<string> = new Subject<string>();

  constructor(
    private sourceService: SignalSourceService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {
  }

  ngOnInit(): void {
    this.loadSources();
    this.search$
      .pipe(debounceTime(this._DEBOUNCE_TIME))
      .subscribe(value => {
        this.search.set(value);
        this.loadSources();
      });
  }

  loadSources(): void {
    this.loading.set(true);

    const params: any = {
      limit: this.pageSize(),
      offset: (this.page() - 1) * this.pageSize(),
    };

    if (this.search()) {
      params.search = this.search();
    }

    if (this.ordering()) {
      params.ordering = this.ordering();
    }

    this.sourceService.list(params).subscribe({
      next: (res) => {
        this.sources.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load signal sources');
      },
    });
  }

  onCreate(): void {
    this.router.navigate(['/signals/sources/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/signals/sources', id]);
  }

  onDelete(id: number): void {
    this.confirm
      .open({
        title: 'Delete Signal Source',
        message: 'This action will permanently delete the signal source.',
        confirmText: 'Delete',
        confirmType: 'error',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.sourceService.delete(id).subscribe({
          next: () => {
            this.toast.success('Signal source deleted');
            this.loadSources();
          },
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

    this.page.set(1);
    this.loadSources();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadSources();
  }
}
