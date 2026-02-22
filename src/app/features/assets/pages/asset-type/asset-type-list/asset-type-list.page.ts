import {Component, OnInit, signal, WritableSignal} from '@angular/core';
import {Router} from '@angular/router';
import {debounceTime, Subject} from 'rxjs';

import {AssetType} from '../../../models/asset-type.model';
import {AssetTypeService} from '../../../services/asset-type.service';
import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';
import {DatePipe} from '@angular/common';

@Component({
  selector: 'app-asset-type-list.page',
  standalone: true,
  templateUrl: './asset-type-list.page.html',
  imports: [
    DatePipe
  ]
})
export class AssetTypeListPage implements OnInit {

  loading = signal(false);
  ordering = signal<string | null>(null);
  page = signal(1);
  pageSize = signal(10);
  search = signal<string | null>(null);

  assetTypes: WritableSignal<AssetType[]> = signal([]);
  total = signal(0);

  protected readonly Math = Math;

  private search$ = new Subject<string>();

  constructor(
    private assetTypeService: AssetTypeService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {
  }

  ngOnInit(): void {
    this.loadAssetTypes();

    this.search$
      .pipe(debounceTime(500))
      .subscribe(value => {
        this.search.set(value);
        this.page.set(1);
        this.loadAssetTypes();
      });
  }

  loadAssetTypes(): void {
    this.loading.set(true);

    const params: any = {
      limit: this.pageSize(),
      offset: (this.page() - 1) * this.pageSize(),
    };

    if (this.search()) params.search = this.search();
    if (this.ordering()) params.ordering = this.ordering();

    this.assetTypeService.list(params).subscribe({
      next: res => {
        this.assetTypes.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: (err) => {
        console.error(err);
        this.loading.set(false);
        this.toast.error('Failed to load asset types');
      }
    });
  }

  onCreate(): void {
    this.router.navigate(['/assets/asset-types/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/assets/asset-types', id]);
  }

  onDelete(id: number): void {
    this.confirm.open({
      title: 'Delete Asset Type',
      message: 'This action will permanently delete the asset type.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;

      this.assetTypeService.delete(id).subscribe({
        next: () => {
          this.toast.success('Asset type deleted');
          this.loadAssetTypes();
        }
      });
    });
  }

  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  toggleOrdering(field: string): void {
    const current = this.ordering();

    if (current === field) this.ordering.set(`-${field}`);
    else if (current === `-${field}`) this.ordering.set(null);
    else this.ordering.set(field);

    this.loadAssetTypes();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.loadAssetTypes();
  }
}
