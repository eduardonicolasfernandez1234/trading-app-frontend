import {Component, OnInit, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';

import {ToastService} from '@/app/core/services/toast.service';
import {AssetType} from '@/app/features/assets/models/asset-type.model';
import {AssetService} from '@/app/features/assets/services/asset.service';
import {AssetTypeService} from '@/app/features/assets/services/asset-type.service';

@Component({
  selector: 'app-asset-form.page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './asset-form.page.html',
})
export class AssetFormPage implements OnInit {

  form!: FormGroup;
  assetId: number | null = null;
  submitting = false;

  assetTypes = signal<AssetType[]>([]);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private assetService: AssetService,
    private assetTypeService: AssetTypeService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
    this.buildForm();
    this.loadAssetTypes();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.assetId = Number(id);
      this.loadAsset(this.assetId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      symbol: ['', Validators.required],
      name: ['', Validators.required],
      pip_value: ['', Validators.required],
      price_decimals: [2, Validators.required],
      is_tradable: [true],
      asset_type_id: ['', Validators.required],
    });
  }

  private loadAssetTypes(): void {
    this.assetTypeService.list({page_size: 1000}).subscribe({
      next: res => this.assetTypes.set(res.results),
    });
  }

  private loadAsset(id: number): void {
    this.assetService.get(id).subscribe({
      next: asset => {
        this.form.patchValue({
          symbol: asset.symbol,
          name: asset.name,
          pip_value: asset.pip_value,
          price_decimals: asset.price_decimals,
          is_tradable: asset.is_tradable,
          asset_type_id: asset.asset_type.id,
        });
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const payload = this.form.getRawValue();

    const request$ = this.assetId
      ? this.assetService.update(this.assetId, payload)
      : this.assetService.create(payload);

    request$.subscribe({
      next: () => {
        this.toast.success(
          this.assetId ? 'Asset updated' : 'Asset created'
        );
        this.router.navigate(['/assets/assets']);
      },
      complete: () => this.submitting = false
    });
  }

  onCancel(): void {
    this.router.navigate(['/assets/assets']);
  }
}
