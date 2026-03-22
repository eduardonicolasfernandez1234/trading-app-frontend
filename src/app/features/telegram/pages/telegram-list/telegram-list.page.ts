import {Component, OnDestroy, OnInit, signal} from '@angular/core';
import {Router} from '@angular/router';
import {interval, Subject, Subscription} from 'rxjs';
import {switchMap, takeUntil} from 'rxjs/operators';
import {NgIconComponent} from '@ng-icons/core';

import {TelegramAccount} from '../../models/telegram-account.model';
import {TelegramService} from '../../services/telegram.service';
import {ToastService} from '@/app/core/services/toast.service';
import {ConfirmDialogService} from '@/app/core/services/confirm-dialog.service';

@Component({
  selector: 'app-telegram-list-page',
  standalone: true,
  imports: [NgIconComponent],
  templateUrl: './telegram-list.page.html',
})
export class TelegramListPage implements OnInit, OnDestroy {
  accounts = signal<TelegramAccount[]>([]);
  loading = signal(false);
  actionInProgress = signal<Record<number, string>>({});

  private destroy$ = new Subject<void>();
  private pollSub?: Subscription;

  constructor(
    private telegramService: TelegramService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService
  ) {}

  ngOnInit(): void {
    this.loadAccounts();
    this.startPolling();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ================= Data
  loadAccounts(): void {
    this.loading.set(true);
    this.telegramService.list({page_size: 100}).subscribe({
      next: (res) => {
        this.accounts.set(res.results);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load Telegram accounts');
      },
    });
  }

  private startPolling(): void {
    // Refresh silently every 5s to keep status up to date
    this.pollSub = interval(5000)
      .pipe(
        takeUntil(this.destroy$),
        switchMap(() => this.telegramService.list({page_size: 100}))
      )
      .subscribe({
        next: (res) => this.accounts.set(res.results),
      });
  }

  // ================= Navigation
  onCreate(): void {
    this.router.navigate(['/telegram/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/telegram', id]);
  }

  onAuthenticate(id: number): void {
    this.router.navigate(['/telegram', id, 'auth']);
  }

  // ================= Connect / Disconnect
  onConnect(account: TelegramAccount): void {
    if (!account.is_authenticated) {
      this.toast.error('Account must be authenticated before connecting. Use the "Authenticate" button first.');
      return;
    }

    this.setAction(account.id, 'connecting');
    this.telegramService.connect(account.id).subscribe({
      next: (res) => {
        this.clearAction(account.id);
        if (res.status === 'started') {
          this.toast.success(`Listener started (PID ${res.pid})`);
        } else if (res.status === 'already_running') {
          this.toast.success('Listener is already running');
        } else if (res.status === 'error' && res.code === 'no_session') {
          this.toast.error('No session found. Please authenticate first.');
        }
        this.loadAccounts();
      },
      error: () => {
        this.clearAction(account.id);
        this.toast.error('Failed to connect listener');
      },
    });
  }

  onDisconnect(account: TelegramAccount): void {
    this.confirm
      .open({
        title: 'Disconnect Listener',
        message: `Stop the Telegram listener for "${account.name}"?`,
        confirmText: 'Disconnect',
        confirmType: 'error',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.setAction(account.id, 'disconnecting');
        this.telegramService.disconnect(account.id).subscribe({
          next: (res) => {
            this.clearAction(account.id);
            if (res.status === 'stopped') {
              this.toast.success('Listener stopped');
            } else {
              this.toast.success('Listener was not running');
            }
            this.loadAccounts();
          },
          error: () => {
            this.clearAction(account.id);
            this.toast.error('Failed to disconnect listener');
          },
        });
      });
  }

  // ================= Delete
  onDelete(account: TelegramAccount): void {
    this.confirm
      .open({
        title: 'Delete Telegram Account',
        message: `This will permanently delete "${account.name}" (${account.phone_number}). The listener will stop if running.`,
        confirmText: 'Delete',
        confirmType: 'error',
      })
      .subscribe((confirmed) => {
        if (!confirmed) return;

        this.telegramService.delete(account.id).subscribe({
          next: () => {
            this.toast.success('Telegram account deleted');
            this.loadAccounts();
          },
          error: () => {
            this.toast.error('Failed to delete account');
          },
        });
      });
  }

  // ================= Helpers
  private setAction(id: number, action: string): void {
    this.actionInProgress.update((prev) => ({...prev, [id]: action}));
  }

  private clearAction(id: number): void {
    this.actionInProgress.update((prev) => {
      const next = {...prev};
      delete next[id];
      return next;
    });
  }

  isActing(id: number): boolean {
    return !!this.actionInProgress()[id];
  }

  getAction(id: number): string {
    return this.actionInProgress()[id] ?? '';
  }
}
