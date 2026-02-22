import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {debounceTime, Subject} from 'rxjs';

import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';
import {Asset} from '@/app/features/assets/models/asset.model';
import {AssetService} from '@/app/features/assets/services/asset.service';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-asset-list.page',
  standalone: true,
  templateUrl: './asset-list.page.html',
  imports: [
    DatePipe
  ],
})
export class AssetListPage implements OnInit {

  loading = signal(false);
  ordering = signal<string | null>(null);
  page = signal(1);
  pageSize = signal(10);
  search = signal<string | null>(null);

  assets: WritableSignal<Asset[]> = signal([]);
  total = signal(0);

  protected readonly Math = Math;

  private search$ = new Subject<string>();

  constructor(
    private assetService: AssetService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {
  }

  ngOnInit(): void {
    this.loadAssets();

    this.search$
      .pipe(debounceTime(500))
      .subscribe(value => {
        this.search.set(value);
        this.page.set(1);
        this.loadAssets();
      });
  }

  loadAssets(): void {
    this.loading.set(true);

    const params: any = {
      limit: this.pageSize(),
      offset: (this.page() - 1) * this.pageSize(),
    };

    if (this.search()) params.search = this.search();
    if (this.ordering()) params.ordering = this.ordering();

    this.assetService.list(params).subscribe({
      next: res => {
        this.assets.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load assets');
      }
    });
  }

  onCreate(): void {
    this.router.navigate(['/assets/assets/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/assets/assets', id]);
  }

  onDelete(id: number): void {
    this.confirm.open({
      title: 'Delete Asset',
      message: 'This action will permanently delete the asset.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;

      this.assetService.delete(id).subscribe({
        next: () => {
          this.toast.success('Asset deleted');
          this.loadAssets();
        }
      });
    });
  }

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

    this.loadAssets();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadAssets();
  }
}
