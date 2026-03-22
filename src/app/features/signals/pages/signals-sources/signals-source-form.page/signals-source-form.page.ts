import {Component, OnInit} from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {SignalSourceService} from '@/app/features/signals/services/signal-source.service';
import {
  PLATFORM_OPTIONS,
  RISK_PROFILE_OPTIONS,
  SIGNAL_STYLE_OPTIONS,
} from '@/app/features/signals/types';
import {ToastService} from '@/app/core/services/toast.service';

@Component({
  selector: 'app-signals-source-form.page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './signals-source-form.page.html',
})
export class SignalsSourceFormPage implements OnInit {

  form!: FormGroup;
  sourceId: number | null = null;
  submitting = false;

  readonly platforms = PLATFORM_OPTIONS;
  readonly styles = SIGNAL_STYLE_OPTIONS;
  readonly risks = RISK_PROFILE_OPTIONS;

  readonly timezones = [
    'UTC−12:00', 'UTC−11:00', 'UTC−10:00', 'UTC−09:00',
    'UTC−08:00', 'UTC−07:00', 'UTC−06:00', 'UTC−05:00',
    'UTC−04:00', 'UTC−03:00', 'UTC−02:00', 'UTC−01:00',
    'UTC±00:00',
    'UTC+01:00', 'UTC+02:00', 'UTC+03:00', 'UTC+04:00',
    'UTC+05:00', 'UTC+06:00', 'UTC+07:00', 'UTC+08:00',
    'UTC+09:00', 'UTC+10:00', 'UTC+11:00', 'UTC+12:00',
  ];

  readonly languages = [
    {code: 'es', label: 'Spanish'},
    {code: 'en', label: 'English'},
    {code: 'pt', label: 'Portuguese'},
    {code: 'fr', label: 'French'},
    {code: 'de', label: 'German'},
    {code: 'it', label: 'Italian'},
    {code: 'zh', label: 'Chinese'},
    {code: 'ja', label: 'Japanese'},
    {code: 'ko', label: 'Korean'},
    {code: 'ru', label: 'Russian'},
  ];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private sourceService: SignalSourceService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
    this.buildForm();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.sourceId = Number(id);
      this.loadSource(this.sourceId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      platform: ['telegram', Validators.required],
      language: ['es', Validators.required],
      timezone: ['UTC±00:00', Validators.required],
      signal_style: ['scalping'],
      risk_profile: ['conservative'],
      description: [''],
      is_private: [false],
    });
  }

  private loadSource(id: number): void {
    this.sourceService.get(id).subscribe({
      next: (source) => this.form.patchValue(source),
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;

    const request$ = this.sourceId
      ? this.sourceService.update(this.sourceId, this.form.value)
      : this.sourceService.create(this.form.value);

    request$.subscribe({
      next: () => {
        this.submitting = false;
        this.toast.success(this.sourceId ? 'Signal source updated' : 'Signal source created');
        this.router.navigate(['/signals/sources']);
      },
      error: () => {
        this.submitting = false;
        this.toast.error('Failed to save signal source');
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/signals/sources']);
  }
}
