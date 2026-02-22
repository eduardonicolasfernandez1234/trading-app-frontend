import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';

import {AssetTypeService} from '../../../services/asset-type.service';
import {ToastService} from '@/app/core/services/toast.service';

@Component({
  selector: 'app-asset-type-form.page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './asset-type-form.page.html',
})
export class AssetTypeFormPage implements OnInit {

  form!: FormGroup;
  assetTypeId: number | null = null;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private assetTypeService: AssetTypeService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
    this.buildForm();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.assetTypeId = Number(id);
      this.loadAssetType(this.assetTypeId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
    });
  }

  private loadAssetType(id: number): void {
    this.assetTypeService.get(id).subscribe({
      next: assetType => {
        this.form.patchValue({
          name: assetType.name,
          description: assetType.description,
        });
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const payload = this.form.value;

    const request$ = this.assetTypeId
      ? this.assetTypeService.update(this.assetTypeId, payload)
      : this.assetTypeService.create(payload);

    request$.subscribe({
      next: () => {
        this.toast.success(
          this.assetTypeId
            ? 'Asset type updated'
            : 'Asset type created'
        );
        this.router.navigate(['/assets/asset-types']);
      },
      complete: () => {
        this.submitting = false;
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/assets/asset-types']);
  }
}
