import {Component, OnInit, signal} from '@angular/core';
import {FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {NgIconComponent} from '@ng-icons/core';

import {TelegramService} from '../../services/telegram.service';
import {TelegramStatus} from '../../models/telegram-status.model';
import {ToastService} from '@/app/core/services/toast.service';

type AuthStep =
  | 'loading'        // initial status load
  | 'request_code'   // ready to request code
  | 'requesting'     // POST request-code in flight
  | 'verify_code'    // waiting for user to enter code
  | 'verifying_code' // POST verify-code in flight
  | 'verify_2fa'     // 2FA password needed
  | 'verifying_2fa'  // POST verify-2fa in flight
  | 'authenticated'; // all done

@Component({
  selector: 'app-telegram-auth-page',
  standalone: true,
  imports: [ReactiveFormsModule, NgIconComponent],
  templateUrl: './telegram-auth.page.html',
})
export class TelegramAuthPage implements OnInit {
  step = signal<AuthStep>('loading');
  status = signal<TelegramStatus | null>(null);
  floodWaitSeconds = signal<number | null>(null);

  accountId!: number;
  accountName = signal('');

  codeForm!: FormGroup;
  twoFaForm!: FormGroup;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private telegramService: TelegramService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.codeForm = this.fb.group({
      code: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(6)]],
    });
    this.twoFaForm = this.fb.group({
      password: ['', Validators.required],
    });

    this.accountId = Number(this.route.snapshot.paramMap.get('id'));
    this.loadStatus();
  }

  // ================= Load initial status
  private loadStatus(): void {
    this.step.set('loading');
    this.telegramService.status(this.accountId).subscribe({
      next: (s) => {
        this.status.set(s);
        this.accountName.set(s.name);
        this.resolveStep(s);
      },
      error: () => {
        this.toast.error('Failed to load account status');
        this.router.navigate(['/telegram']);
      },
    });
  }

  private resolveStep(s: TelegramStatus): void {
    if (s.is_authenticated) {
      this.step.set('authenticated');
    } else if (s.pending_auth === '2fa') {
      this.step.set('verify_2fa');
    } else if (s.pending_auth === 'code') {
      this.step.set('verify_code');
    } else {
      this.step.set('request_code');
    }
  }

  // ================= Step 1: Request code
  onRequestCode(): void {
    this.step.set('requesting');
    this.floodWaitSeconds.set(null);

    this.telegramService.requestCode(this.accountId).subscribe({
      next: (res) => {
        if (res.status === 'error' && res.code === 'flood_wait') {
          this.step.set('request_code');
          this.floodWaitSeconds.set(res.wait_seconds ?? 60);
          this.toast.error(`Flood wait: Telegram blocked the request. Try again in ${res.wait_seconds}s.`);
        } else {
          this.step.set('verify_code');
          this.toast.success('Verification code sent to your Telegram app.');
        }
      },
      error: () => {
        this.step.set('request_code');
        this.toast.error('Failed to request verification code');
      },
    });
  }

  // ================= Step 2: Verify code
  onVerifyCode(): void {
    if (this.codeForm.invalid) {
      this.codeForm.markAllAsTouched();
      return;
    }

    this.step.set('verifying_code');
    const code = this.codeForm.value.code.trim();

    this.telegramService.verifyCode(this.accountId, code).subscribe({
      next: (res) => {
        if (res.status === 'authenticated') {
          this.step.set('authenticated');
          this.toast.success('Account authenticated successfully!');
        } else if (res.status === '2fa_required') {
          this.step.set('verify_2fa');
          this.toast.success('Code accepted. Please enter your 2FA password.');
        } else if (res.status === 'error') {
          this.step.set('verify_code');
          if (res.code === 'code_invalid') {
            this.toast.error('Invalid code. Please check and try again.');
          } else if (res.code === 'code_expired') {
            this.toast.error('Code expired. Request a new one.');
            this.step.set('request_code');
          } else {
            this.toast.error('Verification failed. Please try again.');
          }
        }
      },
      error: () => {
        this.step.set('verify_code');
        this.toast.error('Failed to verify code');
      },
    });
  }

  // ================= Step 3: 2FA password
  onVerify2fa(): void {
    if (this.twoFaForm.invalid) {
      this.twoFaForm.markAllAsTouched();
      return;
    }

    this.step.set('verifying_2fa');
    const password = this.twoFaForm.value.password;

    this.telegramService.verify2fa(this.accountId, password).subscribe({
      next: (res) => {
        if (res.status === 'authenticated') {
          this.step.set('authenticated');
          this.toast.success('Account authenticated successfully!');
        } else {
          this.step.set('verify_2fa');
          this.toast.error('Authentication failed. Check your 2FA password.');
        }
      },
      error: () => {
        this.step.set('verify_2fa');
        this.toast.error('Failed to verify 2FA password');
      },
    });
  }

  // ================= Connect from done step
  onConnect(): void {
    this.telegramService.connect(this.accountId).subscribe({
      next: (res) => {
        if (res.status === 'started') {
          this.toast.success(`Listener started (PID ${res.pid})`);
        } else if (res.status === 'already_running') {
          this.toast.success('Listener is already running');
        } else if (res.status === 'error' && res.code === 'no_session') {
          this.toast.error('Session not found. Re-authenticate.');
        }
        this.router.navigate(['/telegram']);
      },
      error: () => {
        this.toast.error('Failed to start listener');
        this.router.navigate(['/telegram']);
      },
    });
  }

  onBackToList(): void {
    this.router.navigate(['/telegram']);
  }

  // ================= Helpers
  isLoading(): boolean {
    return ['loading', 'requesting', 'verifying_code', 'verifying_2fa'].includes(this.step());
  }

  stepNumber(): number {
    const map: Record<AuthStep, number> = {
      loading: 1,
      request_code: 1,
      requesting: 1,
      verify_code: 2,
      verifying_code: 2,
      verify_2fa: 3,
      verifying_2fa: 3,
      authenticated: 4,
    };
    return map[this.step()];
  }
}
