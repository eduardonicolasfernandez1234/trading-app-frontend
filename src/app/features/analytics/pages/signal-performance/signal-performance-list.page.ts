import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { DatePipe } from '@angular/common';

import { SignalPerformance } from '../../models/signal-performance.model';
import { SignalPerformanceService } from '../../services/signal-performance.service';
import { ToastService } from '@/app/core/services/toast.service';

@Component({
  selector: 'app-signal-performance-list',
  standalone: true,
  templateUrl: './signal-performance-list.page.html',
  imports: [DatePipe],
})
export class SignalPerformanceListPage implements OnInit {
  loading = signal(false);
  page = signal(1);
  pageSize = signal(10);
  ordering = signal<string | null>('-period_start');

  performances: WritableSignal<SignalPerformance[]> = signal([]);
  total = signal(0);

  protected readonly Math = Math;

  constructor(
    private service: SignalPerformanceService,
    private toast: ToastService,
  ) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    const params: any = { page: this.page(), page_size: this.pageSize() };
    if (this.ordering()) params.ordering = this.ordering();

    this.service.list(params).subscribe({
      next: res => {
        this.performances.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load signal performances');
      },
    });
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

  winRateClass(rate: string): string {
    const n = parseFloat(rate);
    if (n >= 60) return 'text-success font-semibold';
    if (n >= 45) return 'text-warning font-semibold';
    return 'text-error font-semibold';
  }

  plClass(value: string): string {
    const n = parseFloat(value);
    if (n > 0) return 'text-success font-semibold';
    if (n < 0) return 'text-error font-semibold';
    return '';
  }
}
