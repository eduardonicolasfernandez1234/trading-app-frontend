import {Component, OnInit} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgIconComponent} from '@ng-icons/core';

import {TelegramService} from '../../services/telegram.service';
import {ToastService} from '@/app/core/services/toast.service';

@Component({
  selector: 'app-telegram-form-page',
  standalone: true,
  imports: [ReactiveFormsModule, NgIconComponent],
  templateUrl: './telegram-form.page.html',
})
export class TelegramFormPage implements OnInit {
  form!: FormGroup;
  accountId: number | null = null;
  loading = false;
  submitting = false;
  showApiHash = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private telegramService: TelegramService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.buildForm();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.accountId = Number(id);
      this.loadAccount(this.accountId);
    }
  }

  private buildForm(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      api_id: [null, [Validators.required, Validators.min(1)]],
      api_hash: ['', [Validators.required, Validators.minLength(32)]],
      phone_number: ['', [Validators.required, Validators.pattern(/^\+\d{7,15}$/)]],
    });
  }

  private loadAccount(id: number): void {
    this.loading = true;
    this.telegramService.get(id).subscribe({
      next: (account) => {
        this.form.patchValue({
          name: account.name,
          api_id: account.api_id,
          api_hash: account.api_hash,
          phone_number: account.phone_number,
        });
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load account');
      },
    });
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    this.submitting = true;
    const payload = this.form.value;

    const request$ = this.accountId
      ? this.telegramService.update(this.accountId, payload)
      : this.telegramService.create(payload);

    request$.subscribe({
      next: (account) => {
        this.submitting = false;
        this.toast.success(
          this.accountId ? 'Account updated' : 'Account created. Now authenticate it to start the listener.'
        );
        // After creating, go directly to auth wizard
        if (!this.accountId) {
          this.router.navigate(['/telegram', account.id, 'auth']);
        } else {
          this.router.navigate(['/telegram']);
        }
      },
      error: () => {
        this.submitting = false;
        this.toast.error('Failed to save account');
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/telegram']);
  }
}
