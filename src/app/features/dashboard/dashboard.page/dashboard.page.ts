import { Component, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { TradeService } from '@/app/features/trades/services/trade.service';
import { TradingSignalService } from '@/app/features/signals/services/trading-signal.service';
import { AnalyticsSnapshotService } from '@/app/features/analytics/services/analytics-snapshot.service';
import { TradeAccountService } from '@/app/features/trades/services/trade-account.service';

import { Trade } from '@/app/features/trades/models/trade.model';
import { TradingSignal } from '@/app/features/signals/models/trading-signal.model';
import { AnalyticsSnapshot } from '@/app/features/analytics/models/analytics-snapshot.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [RouterLink, DatePipe],
  templateUrl: './dashboard.page.html',
})
export class DashboardPage implements OnInit {
  loading = signal(true);

  // KPI counters
  openTrades = signal(0);
  closedTrades = signal(0);
  totalSignals = signal(0);
  totalAccounts = signal(0);

  // Latest data
  recentTrades = signal<Trade[]>([]);
  recentSignals = signal<TradingSignal[]>([]);
  latestSnapshot = signal<AnalyticsSnapshot | null>(null);

  constructor(
    private tradeService: TradeService,
    private signalService: TradingSignalService,
    private analyticsService: AnalyticsSnapshotService,
    private accountService: TradeAccountService,
  ) {}

  ngOnInit(): void {
    forkJoin({
      openTrades: this.tradeService.list({ status: 'open', page_size: 1 }).pipe(catchError(() => of({ count: 0, results: [] }))),
      closedTrades: this.tradeService.list({ status: 'closed', page_size: 1 }).pipe(catchError(() => of({ count: 0, results: [] }))),
      recentTrades: this.tradeService.list({ page_size: 5, ordering: '-opened_at' }).pipe(catchError(() => of({ count: 0, results: [] }))),
      recentSignals: this.signalService.list({ page_size: 5, ordering: '-created_at' }).pipe(catchError(() => of({ count: 0, results: [] }))),
      totalSignals: this.signalService.list({ page_size: 1 }).pipe(catchError(() => of({ count: 0, results: [] }))),
      accounts: this.accountService.list({ page_size: 1 }).pipe(catchError(() => of({ count: 0, results: [] }))),
      snapshot: this.analyticsService.list({ page_size: 1, ordering: '-period_start' }).pipe(catchError(() => of({ count: 0, results: [] }))),
    }).subscribe({
      next: data => {
        this.openTrades.set(data.openTrades.count);
        this.closedTrades.set(data.closedTrades.count);
        this.recentTrades.set(data.recentTrades.results as Trade[]);
        this.recentSignals.set(data.recentSignals.results as TradingSignal[]);
        this.totalSignals.set(data.totalSignals.count);
        this.totalAccounts.set(data.accounts.count);
        this.latestSnapshot.set((data.snapshot.results[0] as AnalyticsSnapshot) ?? null);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  winRateClass(rate: string): string {
    const n = parseFloat(rate);
    if (n >= 60) return 'text-success';
    if (n >= 45) return 'text-warning';
    return 'text-error';
  }

  plClass(value: string): string {
    const n = parseFloat(value);
    if (n > 0) return 'text-success';
    if (n < 0) return 'text-error';
    return '';
  }

  directionClass(direction: string | null): string {
    if (direction === 'buy') return 'badge-info';
    if (direction === 'sell') return 'badge-error';
    return 'badge-ghost';
  }

  tradeStatusClass(status: string): string {
    if (status === 'open') return 'badge-success';
    if (status === 'partial') return 'badge-warning';
    return 'badge-neutral';
  }

  signalDirectionClass(direction: string): string {
    if (direction === 'buy') return 'badge-info';
    if (direction === 'sell') return 'badge-error';
    return 'badge-ghost';
  }
}
