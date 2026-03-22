import {Component, OnInit, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';

import {ToastService} from '@/app/core/services/toast.service';
import {Asset} from '@/app/features/assets/models/asset.model';
import {AssetTradingScheduleService} from '@/app/features/assets/services/asset-trading-schedule.service';
import {AssetService} from '@/app/features/assets/services/asset.service';

@Component({
  selector: 'app-asset-trading-schedule-form.page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './asset-trading-schedule-form.page.html',
})
export class AssetTradingScheduleFormPage implements OnInit {

  form!: FormGroup;
  scheduleId: number | null = null;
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
    private scheduleService: AssetTradingScheduleService,
    private assetService: AssetService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
    this.buildForm();
    this.loadAssets();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.scheduleId = Number(id);
      this.loadSchedule(this.scheduleId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      day_of_week: [0, Validators.required],
      start_time: ['', Validators.required],
      end_time: ['', Validators.required],
      asset_id: ['', Validators.required],
    });
  }

  private loadAssets(): void {
    this.assetService.list({page_size: 1000}).subscribe({
      next: res => this.assets.set(res.results),
    });
  }

  private loadSchedule(id: number): void {
    this.scheduleService.get(id).subscribe({
      next: schedule => {
        this.form.patchValue({
          day_of_week: schedule.day_of_week,
          start_time: schedule.start_time,
          end_time: schedule.end_time,
          asset_id: schedule.asset.id,
        });
      }
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const payload = this.form.getRawValue();

    const request$ = this.scheduleId
      ? this.scheduleService.update(this.scheduleId, payload)
      : this.scheduleService.create(payload);

    request$.subscribe({
      next: () => {
        this.toast.success(
          this.scheduleId
            ? 'Trading schedule updated'
            : 'Trading schedule created'
        );
        this.router.navigate(['/assets/asset-trading-schedules']);
      },
      complete: () => this.submitting = false
    });
  }

  onCancel(): void {
    this.router.navigate(['/assets/asset-trading-schedules']);
  }
}
