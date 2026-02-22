import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {debounceTime, Subject} from 'rxjs';

import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';
import {DatePipe} from '@angular/common';
import {AssetTradingSchedule} from '@/app/features/assets/models/asset-trading-schedule.model';
import {Asset} from '@/app/features/assets/models/asset.model';
import {AssetTradingScheduleService} from '@/app/features/assets/services/asset-trading-schedule.service';
import {AssetService} from '@/app/features/assets/services/asset.service';

@Component({
  selector: 'app-asset-trading-schedule-list.page',
  standalone: true,
  templateUrl: './asset-trading-schedule-list.page.html',
  imports: [DatePipe],
})
export class AssetTradingScheduleListPage implements OnInit {

  loading = signal(false);
  ordering = signal<string | null>(null);
  page = signal(1);
  pageSize = signal(10);
  search = signal<string | null>(null);

  selectedAsset = signal<number | null>(null);
  selectedDay = signal<number | null>(null);

  schedules: WritableSignal<AssetTradingSchedule[]> = signal([]);
  assets = signal<Asset[]>([]);
  total = signal(0);

  protected readonly Math = Math;

  private search$ = new Subject<string>();

  days = [
    {value: 0, label: 'Monday'},
    {value: 1, label: 'Tuesday'},
    {value: 2, label: 'Wednesday'},
    {value: 3, label: 'Thursday'},
    {value: 4, label: 'Friday'},
    {value: 5, label: 'Saturday'},
    {value: 6, label: 'Sunday'},
  ];

  constructor(
    private scheduleService: AssetTradingScheduleService,
    private assetService: AssetService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {
  }

  ngOnInit(): void {
    this.loadAssets();
    this.loadSchedules();

    this.search$
      .pipe(debounceTime(500))
      .subscribe(value => {
        this.search.set(value);
        this.page.set(1);
        this.loadSchedules();
      });
  }

  loadAssets(): void {
    this.assetService.list({limit: 1000}).subscribe({
      next: res => this.assets.set(res.results),
    });
  }

  loadSchedules(): void {
    this.loading.set(true);

    const params: any = {
      limit: this.pageSize(),
      offset: (this.page() - 1) * this.pageSize(),
    };

    if (this.search()) params.search = this.search();
    if (this.ordering()) params.ordering = this.ordering();
    if (this.selectedAsset()) params.asset = this.selectedAsset();
    if (this.selectedDay() !== null) params.day_of_week = this.selectedDay();

    this.scheduleService.list(params).subscribe({
      next: res => {
        this.schedules.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load trading schedules');
      }
    });
  }

  onCreate(): void {
    this.router.navigate(['/assets/asset-trading-schedules/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/assets/asset-trading-schedules', id]);
  }

  onDelete(id: number): void {
    this.confirm.open({
      title: 'Delete Trading Schedule',
      message: 'This action will permanently delete the schedule.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;

      this.scheduleService.delete(id).subscribe({
        next: () => {
          this.toast.success('Trading schedule deleted');
          this.loadSchedules();
        }
      });
    });
  }

  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  onAssetFilter(event: any): void {
    const value = event?.target?.value;
    this.selectedAsset.set(value ? Number(value) : null);
    this.page.set(1);
    this.loadSchedules();
  }

  onDayFilter(event: any): void {
    const value = event?.target?.value;
    this.selectedDay.set(value ? Number(value) : null);
    this.page.set(1);
    this.loadSchedules();
  }

  toggleOrdering(field: string): void {
    const current = this.ordering();

    if (current === field) this.ordering.set(`-${field}`);
    else if (current === `-${field}`) this.ordering.set(null);
    else this.ordering.set(field);

    this.loadSchedules();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadSchedules();
  }
}
