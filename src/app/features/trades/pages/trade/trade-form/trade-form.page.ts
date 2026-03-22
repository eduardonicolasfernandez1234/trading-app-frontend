import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { forkJoin, of } from 'rxjs';
import { catchError } from 'rxjs/operators';

import { TradeAccount } from '../../../models/trade-account.model';
import { TradeService } from '../../../services/trade.service';
import { TradeAccountService } from '../../../services/trade-account.service';
import { ToastService } from '@/app/core/services/toast.service';
import { AssetService } from '@/app/features/assets/services/asset.service';
import { Asset } from '@/app/features/assets/models/asset.model';
import { TradingSignalService } from '@/app/features/signals/services/trading-signal.service';
import { TradingSignal } from '@/app/features/signals/models/trading-signal.model';

@Component({
  selector: 'app-trade-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './trade-form.page.html',
})
export class TradeFormPage implements OnInit {
  form!: FormGroup;
  tradeId: number | null = null;
  submitting = false;

  accounts: WritableSignal<TradeAccount[]> = signal([]);
  assets: WritableSignal<Asset[]> = signal([]);
  signals: WritableSignal<TradingSignal[]> = signal([]);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private tradeService: TradeService,
    private accountService: TradeAccountService,
    private assetService: AssetService,
    private signalService: TradingSignalService,
    private toast: ToastService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      trade_account_id: [null, Validators.required],
      asset_id: [null, Validators.required],
      direction: [null],
      status: ['open', Validators.required],
      opened_at: ['', Validators.required],
      closed_at: [''],
      notes: [''],
      trading_signal_id: [null],
    });

    forkJoin({
      accounts: this.accountService.list({ page_size: 200 }).pipe(catchError(() => of({ results: [], count: 0, next: null, previous: null }))),
      assets: this.assetService.list({ page_size: 200 }).pipe(catchError(() => of({ results: [], count: 0, next: null, previous: null }))),
      signals: this.signalService.list({ page_size: 200 }).pipe(catchError(() => of({ results: [], count: 0, next: null, previous: null }))),
    }).subscribe(({ accounts, assets, signals }) => {
      this.accounts.set(accounts.results);
      this.assets.set(assets.results);
      this.signals.set(signals.results);
    });

    const paramId = this.route.snapshot.paramMap.get('id');
    const queryId = this.route.snapshot.queryParamMap.get('edit');
    const id = paramId ?? queryId;
    if (id) {
      this.tradeId = Number(id);
      this.tradeService.get(this.tradeId).subscribe({
        next: trade => {
          this.form.patchValue({
            trade_account_id: trade.trade_account?.id ?? null,
            asset_id: trade.asset?.id ?? null,
            direction: trade.direction,
            status: trade.status,
            opened_at: trade.opened_at ? this.toDatetimeLocal(trade.opened_at) : '',
            closed_at: trade.closed_at ? this.toDatetimeLocal(trade.closed_at) : '',
            notes: trade.notes ?? '',
            trading_signal_id: trade.trading_signal?.id ?? null,
          });
        },
      });
    } else {
      this.form.patchValue({ opened_at: this.toDatetimeLocal(new Date().toISOString()) });
    }
  }

  private toDatetimeLocal(iso: string): string {
    return iso ? iso.substring(0, 16) : '';
  }

  private toIso(local: string): string {
    return local ? new Date(local).toISOString() : '';
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;
    this.submitting = true;

    const raw = this.form.value;
    const payload: any = {
      trade_account_id: raw.trade_account_id,
      asset_id: raw.asset_id,
      status: raw.status,
      opened_at: this.toIso(raw.opened_at),
    };
    if (raw.direction) payload.direction = raw.direction;
    if (raw.closed_at) payload.closed_at = this.toIso(raw.closed_at);
    if (raw.notes) payload.notes = raw.notes;
    if (raw.trading_signal_id) payload.trading_signal_id = raw.trading_signal_id;

    const request$ = this.tradeId
      ? this.tradeService.update(this.tradeId, payload)
      : this.tradeService.create(payload);

    request$.subscribe({
      next: trade => {
        this.toast.success(this.tradeId ? 'Trade updated' : 'Trade created');
        this.router.navigate(['/trades', trade.id]);
      },
      error: () => { this.submitting = false; },
    });
  }

  onCancel(): void {
    this.router.navigate(['/trades']);
  }
}
