import {Component, OnInit, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators,} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';

import {SignalProviderService} from '@/app/features/signals/services/signal-provider.service';
import {SignalSourceService} from '@/app/features/signals/services/signal-source.service';
import {ToastService} from '@/app/core/services/toast.service';
import {SignalSource} from '@/app/features/signals/models/signal-source.model';

@Component({
  selector: 'app-signals-provider-form.page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './signals-providers-form.page.html',
})
export class SignalsProviderFormPage implements OnInit {

  public readonly sources = signal<SignalSource[]>([]);

  public form!: FormGroup;
  public providerId: number | null = null;
  public submitting = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private providerService: SignalProviderService,
    private sourceService: SignalSourceService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
    this.buildForm();
    this.loadSources();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.providerId = Number(id);
      this.loadProvider(this.providerId);
    }

    this.form.get('is_anonymous')?.valueChanges.subscribe(isAnonymous => {
      const name = this.form.get('name');
      const alias = this.form.get('alias');

      if (isAnonymous) {
        name?.disable();
        alias?.disable();
      } else {
        name?.enable();
        alias?.enable();
      }
    });
  }

  private buildForm(): void {
    this.form = this.fb.group({
      signal_source_id: ['', Validators.required],
      name: ['', Validators.required],
      alias: [''],
      is_anonymous: [false],
      experience_level: [''],
      notes: [''],
    });
  }

  private loadSources(): void {
    this.sourceService.list({page_size: 1000}).subscribe({
      next: res => this.sources.set(res.results),
    });
  }

  private loadProvider(id: number): void {
    this.providerService.get(id).subscribe({
      next: provider => {
        this.form.patchValue({
          signal_source_id: provider.signal_source.id,
          name: provider.name,
          alias: provider.alias,
          is_anonymous: provider.is_anonymous,
          experience_level: provider.experience_level,
          notes: provider.notes,
        });
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const payload = this.form.getRawValue();

    const request$ = this.providerId
      ? this.providerService.update(this.providerId, payload)
      : this.providerService.create(payload);

    request$.subscribe({
      next: () => {
        this.submitting = false;
        this.toast.success(
          this.providerId ? 'Signal provider updated' : 'Signal provider created'
        );
        this.router.navigate(['/signals/providers']);
      },
      error: () => {
        this.submitting = false;
        this.toast.error('Failed to save signal provider');
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/signals/providers']);
  }
}
