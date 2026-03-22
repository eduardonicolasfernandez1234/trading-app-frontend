import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { DatePipe } from '@angular/common';

import { Trade } from '../../../models/trade.model';
import { TradeAccount } from '../../../models/trade-account.model';
import { TradeService } from '../../../services/trade.service';
import { TradeAccountService } from '../../../services/trade-account.service';
import { ToastService } from '@/app/core/services/toast.service';
import { ConfirmDialogService } from '@/app/core/services/confirm-dialog.service';

@Component({
  selector: 'app-trade-list',
  standalone: true,
  templateUrl: './trade-list.page.html',
  imports: [DatePipe],
})
export class TradeListPage implements OnInit {
  loading = signal(false);
  page = signal(1);
  pageSize = signal(10);
  search = signal<string | null>(null);
  ordering = signal<string | null>(null);
  filterAccount = signal<number | null>(null);
  filterStatus = signal<string | null>(null);

  trades: WritableSignal<Trade[]> = signal([]);
  accounts: WritableSignal<TradeAccount[]> = signal([]);
  total = signal(0);

  protected readonly Math = Math;
  private search$ = new Subject<string>();

  constructor(
    private tradeService: TradeService,
    private accountService: TradeAccountService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService,
  ) {}

  ngOnInit(): void {
    this.loadAccounts();
    this.load();
    this.search$.pipe(debounceTime(500)).subscribe(value => {
      this.search.set(value);
      this.page.set(1);
      this.load();
    });
  }

  private loadAccounts(): void {
    this.accountService.list({ page_size: 200 }).subscribe({
      next: res => this.accounts.set(res.results),
    });
  }

  load(): void {
    this.loading.set(true);
    const params: any = { page: this.page(), page_size: this.pageSize() };
    if (this.search()) params.search = this.search();
    if (this.ordering()) params.ordering = this.ordering();
    if (this.filterAccount()) params.trade_account = this.filterAccount();
    if (this.filterStatus()) params.status = this.filterStatus();

    this.tradeService.list(params).subscribe({
      next: res => {
        this.trades.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load trades');
      },
    });
  }

  onCreate(): void {
    this.router.navigate(['/trades/new']);
  }

  onView(id: number): void {
    this.router.navigate(['/trades', id]);
  }

  onDelete(id: number): void {
    this.confirm.open({
      title: 'Delete Trade',
      message: 'This will permanently delete the trade and all associated data.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.tradeService.delete(id).subscribe({
        next: () => {
          this.toast.success('Trade deleted');
          this.load();
        },
      });
    });
  }

  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  onFilterAccount(value: string): void {
    this.filterAccount.set(value ? Number(value) : null);
    this.page.set(1);
    this.load();
  }

  onFilterStatus(value: string): void {
    this.filterStatus.set(value || null);
    this.page.set(1);
    this.load();
  }

  toggleOrdering(field: string): void {
    const current = this.ordering();
    if (current === field) this.ordering.set(`-${field}`);
    else if (current === `-${field}`) this.ordering.set(null);
    else this.ordering.set(field);
    this.load();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.load();
  }

  statusClass(status: string): string {
    switch (status) {
      case 'open': return 'badge-success';
      case 'closed': return 'badge-neutral';
      case 'partial': return 'badge-warning';
      default: return 'badge-ghost';
    }
  }

  directionClass(direction: string | null): string {
    if (direction === 'buy') return 'badge-info';
    if (direction === 'sell') return 'badge-error';
    return 'badge-ghost';
  }
}
