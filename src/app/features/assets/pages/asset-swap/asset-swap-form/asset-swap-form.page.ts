import {Component, OnInit, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';

import {ToastService} from '@/app/core/services/toast.service';
import {Asset} from '@/app/features/assets/models/asset.model';
import {AssetSwapService} from '@/app/features/assets/services/asset-swap.service';
import {AssetService} from '@/app/features/assets/services/asset.service';

@Component({
  selector: 'app-asset-swap-form.page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './asset-swap-form.page.html',
})
export class AssetSwapFormPage implements OnInit {

  form!: FormGroup;
  swapId: number | null = null;
  submitting = false;

  assets = signal<Asset[]>([]);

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
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private swapService: AssetSwapService,
    private assetService: AssetService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
    this.buildForm();
    this.loadAssets();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.swapId = Number(id);
      this.loadSwap(this.swapId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      swap_long: ['', Validators.required],
      swap_short: ['', Validators.required],
      triple_swap_day: [2, Validators.required],
      asset_id: ['', Validators.required],
    });
  }

  private loadAssets(): void {
    this.assetService.list({page_size: 1000}).subscribe({
      next: res => this.assets.set(res.results),
    });
  }

  private loadSwap(id: number): void {
    this.swapService.get(id).subscribe({
      next: swap => {
        this.form.patchValue({
          swap_long: swap.swap_long,
          swap_short: swap.swap_short,
          triple_swap_day: swap.triple_swap_day,
          asset_id: swap.asset.id,
        });
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const payload = this.form.getRawValue();

    const request$ = this.swapId
      ? this.swapService.update(this.swapId, payload)
      : this.swapService.create(payload);

    request$.subscribe({
      next: () => {
        this.toast.success(
          this.swapId ? 'Swap updated' : 'Swap created'
        );
        this.router.navigate(['/assets/asset-swaps']);
      },
      complete: () => this.submitting = false
    });
  }

  onCancel(): void {
    this.router.navigate(['/assets/asset-swaps']);
  }
}
