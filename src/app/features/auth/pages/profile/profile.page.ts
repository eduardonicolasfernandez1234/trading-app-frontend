import { Component, OnInit, signal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { User } from '../../models/user.model';
import { UserProfile } from '../../models/user-profile.model';
import { UserTradingPreferences } from '../../models/user-trading-preferences.model';
import { UserRiskProfile } from '../../models/user-risk-profile.model';
import { UserNotificationSettings } from '../../models/user-notification-settings.model';

import { AuthService } from '../../services/auth.service';
import { UserService } from '../../services/user.service';
import { UserProfileService } from '../../services/user-profile.service';
import { UserTradingPreferencesService } from '../../services/user-trading-preferences.service';
import { UserRiskProfileService } from '../../services/user-risk-profile.service';
import { UserNotificationSettingsService } from '../../services/user-notification-settings.service';
import { ToastService } from '@/app/core/services/toast.service';
import { ConfirmDialogService } from '@/app/core/services/confirm-dialog.service';

const empty = { results: [], count: 0, next: null, previous: null };

@Component({
  selector: 'app-profile-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './profile.page.html',
})
export class ProfilePage implements OnInit {
  loading = signal(true);
  savingAccount = signal(false);
  savingPassword = signal(false);
  savingProfile = signal(false);
  savingPrefs = signal(false);
  savingRisk = signal(false);
  savingNotifications = signal(false);

  user = signal<User | null>(null);
  profile = signal<UserProfile | null>(null);
  prefs = signal<UserTradingPreferences | null>(null);
  riskProfile = signal<UserRiskProfile | null>(null);
  notificationSettings = signal<UserNotificationSettings | null>(null);

  accountForm!: FormGroup;
  passwordForm!: FormGroup;
  profileForm!: FormGroup;
  prefsForm!: FormGroup;
  riskForm!: FormGroup;
  notificationsForm!: FormGroup;

  readonly roles = [
    { value: 'trader', label: 'Trader' },
    { value: 'analyst', label: 'Analyst' },
    { value: 'admin', label: 'Admin' },
  ];

  readonly timezones = [
    'UTC', 'America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles',
    'America/La_Paz', 'America/Lima', 'America/Bogota', 'America/Santiago',
    'America/Sao_Paulo', 'America/Buenos_Aires', 'America/Mexico_City',
    'Europe/London', 'Europe/Paris', 'Europe/Berlin', 'Europe/Madrid',
    'Europe/Rome', 'Europe/Moscow',
    'Asia/Dubai', 'Asia/Kolkata', 'Asia/Singapore', 'Asia/Tokyo', 'Asia/Shanghai',
    'Asia/Hong_Kong', 'Asia/Seoul',
    'Australia/Sydney', 'Australia/Melbourne',
    'Pacific/Auckland',
    'Africa/Johannesburg', 'Africa/Cairo',
  ];

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private userService: UserService,
    private profileService: UserProfileService,
    private prefsService: UserTradingPreferencesService,
    private riskService: UserRiskProfileService,
    private notifService: UserNotificationSettingsService,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    this.buildForms();
    this.loadData();
  }

  private buildForms(): void {
    this.accountForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: ['trader', Validators.required],
    });

    this.passwordForm = this.fb.group({
      current_password: ['', Validators.required],
      new_password: ['', [Validators.required, Validators.minLength(8)]],
      new_password2: ['', Validators.required],
    });

    this.profileForm = this.fb.group({
      display_name: [''],
      country: [''],
      timezone: ['UTC'],
      experience_years: [0, [Validators.min(0), Validators.max(60)]],
      notes: [''],
    });

    this.prefsForm = this.fb.group({
      preferred_assets: [''],
      preferred_sessions: [''],
      allow_crypto: [true],
      allow_forex: [true],
      auto_close_enabled: [false],
    });

    this.riskForm = this.fb.group({
      risk_per_trade_percent: ['1.00', [Validators.required, Validators.min(0)]],
      max_daily_drawdown_percent: [''],
      max_open_trades: [5, [Validators.required, Validators.min(1)]],
      use_risk_suggestions: [true],
    });

    this.notificationsForm = this.fb.group({
      notify_trade_open: [true],
      notify_trade_close: [true],
      notify_drawdown_alert: [true],
      email_notifications: [true],
      push_notifications: [false],
    });
  }

  private loadData(): void {
    const userId = this.auth.currentUser()!.id;

    forkJoin({
      user: this.userService.getMe(),
      profiles: this.profileService.list({ user_id: userId }).pipe(catchError(() => of(empty))),
      prefs: this.prefsService.list({ user_id: userId }).pipe(catchError(() => of(empty))),
      risk: this.riskService.list({ user_id: userId }).pipe(catchError(() => of(empty))),
      notif: this.notifService.list({ user_id: userId }).pipe(catchError(() => of(empty))),
    }).subscribe({
      next: ({ user, profiles, prefs, risk, notif }) => {
        this.user.set(user);
        this.accountForm.patchValue({ email: user.email, role: user.role });

        const profile = (profiles as any).results[0] ?? null;
        this.profile.set(profile);
        if (profile) {
          this.profileForm.patchValue({
            display_name: profile.display_name ?? '',
            country: profile.country ?? '',
            timezone: profile.timezone,
            experience_years: profile.experience_years,
            notes: profile.notes ?? '',
          });
        }

        const p = (prefs as any).results[0] ?? null;
        this.prefs.set(p);
        if (p) {
          this.prefsForm.patchValue({
            preferred_assets: (p.preferred_assets ?? []).join(', '),
            preferred_sessions: (p.preferred_sessions ?? []).join(', '),
            allow_crypto: p.allow_crypto,
            allow_forex: p.allow_forex,
            auto_close_enabled: p.auto_close_enabled,
          });
        }

        const r = (risk as any).results[0] ?? null;
        this.riskProfile.set(r);
        if (r) {
          this.riskForm.patchValue({
            risk_per_trade_percent: r.risk_per_trade_percent,
            max_daily_drawdown_percent: r.max_daily_drawdown_percent ?? '',
            max_open_trades: r.max_open_trades,
            use_risk_suggestions: r.use_risk_suggestions,
          });
        }

        const n = (notif as any).results[0] ?? null;
        this.notificationSettings.set(n);
        if (n) {
          this.notificationsForm.patchValue({
            notify_trade_open: n.notify_trade_open,
            notify_trade_close: n.notify_trade_close,
            notify_drawdown_alert: n.notify_drawdown_alert,
            email_notifications: n.email_notifications,
            push_notifications: n.push_notifications,
          });
        }

        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load profile data.');
      },
    });
  }

  // ---- Save Account ----
  onSaveAccount(): void {
    if (this.accountForm.invalid || this.savingAccount()) return;
    this.savingAccount.set(true);

    this.userService.updateMe(this.accountForm.value).subscribe({
      next: (user) => {
        this.user.set(user);
        this.auth.updateStoredUser(user);
        this.savingAccount.set(false);
        this.toast.success('Account updated.');
      },
      error: () => {
        this.savingAccount.set(false);
        this.toast.error('Failed to update account.');
      },
    });
  }

  // ---- Change Password ----
  onChangePassword(): void {
    if (this.passwordForm.invalid || this.savingPassword()) return;

    const { current_password, new_password, new_password2 } = this.passwordForm.value;
    if (new_password !== new_password2) {
      this.toast.error('New passwords do not match.');
      return;
    }

    this.savingPassword.set(true);
    this.userService.changePassword(current_password, new_password, new_password2).subscribe({
      next: () => {
        this.savingPassword.set(false);
        this.passwordForm.reset();
        this.toast.success('Password changed successfully.');
      },
      error: () => {
        this.savingPassword.set(false);
        this.toast.error('Failed to change password. Check your current password.');
      },
    });
  }

  // ---- Save Personal Profile ----
  onSaveProfile(): void {
    if (this.profileForm.invalid || this.savingProfile()) return;
    this.savingProfile.set(true);

    const userId = this.auth.currentUser()!.id;
    const existing = this.profile();
    const payload = { ...this.profileForm.value, user_id: userId };

    const req$ = existing
      ? this.profileService.update(existing.id, payload)
      : this.profileService.create(payload);

    req$.subscribe({
      next: (p) => {
        this.profile.set(p);
        this.savingProfile.set(false);
        this.toast.success('Profile updated.');
      },
      error: () => {
        this.savingProfile.set(false);
        this.toast.error('Failed to update profile.');
      },
    });
  }

  // ---- Save Trading Preferences ----
  onSavePrefs(): void {
    if (this.savingPrefs()) return;
    this.savingPrefs.set(true);

    const userId = this.auth.currentUser()!.id;
    const raw = this.prefsForm.value;
    const payload = {
      user_id: userId,
      preferred_assets: raw.preferred_assets
        ? raw.preferred_assets.split(',').map((s: string) => s.trim()).filter(Boolean)
        : [],
      preferred_sessions: raw.preferred_sessions
        ? raw.preferred_sessions.split(',').map((s: string) => s.trim()).filter(Boolean)
        : [],
      allow_crypto: raw.allow_crypto,
      allow_forex: raw.allow_forex,
      auto_close_enabled: raw.auto_close_enabled,
    };

    const existing = this.prefs();
    const req$ = existing
      ? this.prefsService.update(existing.id, payload)
      : this.prefsService.create(payload);

    req$.subscribe({
      next: (p) => {
        this.prefs.set(p);
        this.savingPrefs.set(false);
        this.toast.success('Trading preferences updated.');
      },
      error: () => {
        this.savingPrefs.set(false);
        this.toast.error('Failed to update trading preferences.');
      },
    });
  }

  // ---- Save Risk Profile ----
  onSaveRisk(): void {
    if (this.riskForm.invalid || this.savingRisk()) return;
    this.savingRisk.set(true);

    const userId = this.auth.currentUser()!.id;
    const raw = this.riskForm.value;
    const payload = {
      user_id: userId,
      risk_per_trade_percent: raw.risk_per_trade_percent,
      max_daily_drawdown_percent: raw.max_daily_drawdown_percent || null,
      max_open_trades: raw.max_open_trades,
      use_risk_suggestions: raw.use_risk_suggestions,
    };

    const existing = this.riskProfile();
    const req$ = existing
      ? this.riskService.update(existing.id, payload)
      : this.riskService.create(payload);

    req$.subscribe({
      next: (r) => {
        this.riskProfile.set(r);
        this.savingRisk.set(false);
        this.toast.success('Risk profile updated.');
      },
      error: () => {
        this.savingRisk.set(false);
        this.toast.error('Failed to update risk profile.');
      },
    });
  }

  // ---- Save Notifications ----
  onSaveNotifications(): void {
    if (this.savingNotifications()) return;
    this.savingNotifications.set(true);

    const userId = this.auth.currentUser()!.id;
    const existing = this.notificationSettings();
    const payload = { ...this.notificationsForm.value, user_id: userId };

    const req$ = existing
      ? this.notifService.update(existing.id, payload)
      : this.notifService.create(payload);

    req$.subscribe({
      next: (n) => {
        this.notificationSettings.set(n);
        this.savingNotifications.set(false);
        this.toast.success('Notification settings updated.');
      },
      error: () => {
        this.savingNotifications.set(false);
        this.toast.error('Failed to update notification settings.');
      },
    });
  }

  // ---- Logout ----
  onLogout(): void {
    this.auth.logout();
  }

  // ---- Delete Account ----
  onDeleteAccount(): void {
    this.confirm
      .open({
        title: 'Delete Account',
        message: 'This will permanently delete your account and all associated data. This action cannot be undone.',
        confirmText: 'Delete my account',
        confirmType: 'error',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        const userId = this.auth.currentUser()!.id;
        this.userService.delete(userId).subscribe({
          next: () => {
            this.toast.success('Account deleted.');
            this.auth.logout();
          },
          error: () => {
            this.toast.error('Failed to delete account.');
          },
        });
      });
  }
}
