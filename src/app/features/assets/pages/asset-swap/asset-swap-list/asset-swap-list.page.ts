import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {debounceTime, Subject} from 'rxjs';


import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';
import {DatePipe} from '@angular/common';
import {AssetSwap} from '@/app/features/assets/models/asset-swap.model';
import {Asset} from '@/app/features/assets/models/asset.model';
import {AssetSwapService} from '@/app/features/assets/services/asset-swap.service';
import {AssetService} from '@/app/features/assets/services/asset.service';

@Component({
  selector: 'app-asset-swap-list.page',
  standalone: true,
  templateUrl: './asset-swap-list.page.html',
  imports: [DatePipe],
})
export class AssetSwapListPage implements OnInit {

  loading = signal(false);
  ordering = signal<string | null>(null);
  page = signal(1);
  pageSize = signal(10);
  search = signal<string | null>(null);

  selectedAsset = signal<number | null>(null);

  swaps: WritableSignal<AssetSwap[]> = signal([]);
  assets = signal<Asset[]>([]);
  total = signal(0);

  protected readonly Math = Math;

  private search$ = new Subject<string>();

  constructor(
    private swapService: AssetSwapService,
    private assetService: AssetService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {
  }

  ngOnInit(): void {
    this.loadAssets();
    this.loadSwaps();

    this.search$
      .pipe(debounceTime(500))
      .subscribe(value => {
        this.search.set(value);
        this.page.set(1);
        this.loadSwaps();
      });
  }

  loadAssets(): void {
    this.assetService.list({limit: 1000}).subscribe({
      next: res => this.assets.set(res.results),
    });
  }

  loadSwaps(): void {
    this.loading.set(true);

    const params: any = {
      limit: this.pageSize(),
      offset: (this.page() - 1) * this.pageSize(),
    };

    if (this.search()) params.search = this.search();
    if (this.ordering()) params.ordering = this.ordering();
    if (this.selectedAsset()) params.asset = this.selectedAsset();

    this.swapService.list(params).subscribe({
      next: res => {
        this.swaps.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load asset swaps');
      }
    });
  }

  onCreate(): void {
    this.router.navigate(['/assets/asset-swaps/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/assets/asset-swaps', id]);
  }

  onDelete(id: number): void {
    this.confirm.open({
      title: 'Delete Asset Swap',
      message: 'This action will permanently delete the swap configuration.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;

      this.swapService.delete(id).subscribe({
        next: () => {
          this.toast.success('Swap deleted');
          this.loadSwaps();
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
    this.loadSwaps();
  }

  toggleOrdering(field: string): void {
    const current = this.ordering();

    if (current === field) this.ordering.set(`-${field}`);
    else if (current === `-${field}`) this.ordering.set(null);
    else this.ordering.set(field);

    this.loadSwaps();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadSwaps();
  }
}
