import {Component, OnInit} from '@angular/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';
import {forkJoin, of, switchMap} from 'rxjs';

import {Asset} from '@/app/features/assets/models/asset.model';
import {SignalSource} from '@/app/features/signals/models/signal-source.model';
import {SignalProvider} from '@/app/features/signals/models/signal-provider.model';
import {TradingSignal} from '@/app/features/signals/models/trading-signal.model';
import {TradingSignalPayload} from '@/app/features/signals/payload/trading-signal.payload';

import {AssetService} from '@/app/features/assets/services/asset.service';
import {TradingSignalService} from '@/app/features/signals/services/trading-signal.service';
import {SignalSourceService} from '@/app/features/signals/services/signal-source.service';
import {SignalProviderService} from '@/app/features/signals/services/signal-provider.service';
import {SignalTakeProfitService} from '@/app/features/signals/services/signal-take-profit.service';
import {ToastService} from '@/app/core/services/toast.service';

@Component({
  selector: 'app-signal-form-page',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './signals-form.page.html',
})
export class SignalFormPage implements OnInit {
  readonly MAX_TAKE_PROFITS = 10;

  form!: FormGroup;

  loading = false;
  submitting = false;

  signalId: number | null = null;
  assets: Asset[] = [];
  sources: SignalSource[] = [];
  providers: SignalProvider[] = [];

  /** IDs of existing take profits when editing — needed to delete them on save */
  private existingTpIds: number[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private assetService: AssetService,
    private tradingSignalService: TradingSignalService,
    private sourceService: SignalSourceService,
    private providerService: SignalProviderService,
    private tpService: SignalTakeProfitService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.buildForm();
    this.loadAssets();
    this.loadSources();

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.signalId = Number(id);
      this.loadSignal(this.signalId);
    }

    this.form.get('signal_source_id')?.valueChanges.subscribe((sourceId) => {
      this.providers = [];
      this.form.patchValue({signal_provider_id: null});
      if (sourceId) {
        this.loadProviders(Number(sourceId));
      }
    });
  }

  private buildForm(): void {
    this.form = this.fb.group({
      direction: ['', Validators.required],
      asset_id: [null, Validators.required],
      signal_source_id: [null, Validators.required],
      signal_provider_id: [null],

      entry_price: [null, [Validators.required, Validators.min(0)]],
      stop_loss: [null, [Validators.required, Validators.min(0)]],

      take_profits: this.fb.array([]),

      execution_type: ['market', Validators.required],
      confidence_level: [null],
      session: [null],
      timeframe: [''],

      signal_time: ['', Validators.required],
      raw_message: [''],
    });

    this.addTakeProfit();
  }

  // ================= Take Profits
  get takeProfits(): FormArray {
    return this.form.get('take_profits') as FormArray;
  }

  addTakeProfit(): void {
    if (this.takeProfits.length >= this.MAX_TAKE_PROFITS) return;
    this.takeProfits.push(
      this.fb.group({
        price: [null, [Validators.required, Validators.min(0)]],
      })
    );
  }

  removeTakeProfit(index: number): void {
    if (this.takeProfits.length <= 1) return;
    this.takeProfits.removeAt(index);
  }

  // ================= Data loading
  loadAssets(): void {
    this.assetService.list({page_size: 200}).subscribe({
      next: (res) => (this.assets = res.results),
    });
  }

  loadSources(): void {
    this.sourceService.list({page_size: 100}).subscribe({
      next: (res) => (this.sources = res.results),
    });
  }

  loadProviders(sourceId: number): void {
    this.providerService.list({signal_source: sourceId, page_size: 100}).subscribe({
      next: (res) => (this.providers = res.results),
    });
  }

  loadSignal(id: number): void {
    this.loading = true;

    this.tradingSignalService.get(id).subscribe({
      next: (signal: TradingSignal) => {
        // Store existing TP ids for deletion on save
        this.existingTpIds = signal.take_profits.map((tp) => tp.id);

        // Find asset by symbol to get asset_id
        const matchedAsset = this.assets.find((a) => a.symbol === signal.asset);

        this.form.patchValue({
          direction: signal.direction,
          asset_id: matchedAsset?.id ?? null,
          signal_source_id: signal.signal_source.id,
          signal_provider_id: signal.signal_provider?.id ?? null,
          entry_price: signal.entry_price,
          stop_loss: signal.stop_loss,
          execution_type: signal.execution_type,
          confidence_level: signal.confidence_level ?? null,
          session: signal.session ?? null,
          timeframe: signal.timeframe ?? '',
          signal_time: this.toDatetimeLocal(signal.signal_time),
          raw_message: signal.raw_message ?? '',
        });

        // Load providers for the selected source
        this.loadProviders(signal.signal_source.id);

        // Rebuild take profits FormArray
        while (this.takeProfits.length > 0) {
          this.takeProfits.removeAt(0);
        }
        for (const tp of signal.take_profits) {
          this.takeProfits.push(
            this.fb.group({price: [tp.price, [Validators.required, Validators.min(0)]]})
          );
        }
        if (this.takeProfits.length === 0) {
          this.addTakeProfit();
        }

        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load trading signal');
      },
    });
  }

  // ================= Direction selector
  onSelectDirection(direction: 'buy' | 'sell'): void {
    this.form.get('direction')?.setValue(direction);
  }

  // ================= Submit
  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;

    const raw = this.form.value;
    const payload: TradingSignalPayload = {
      direction: raw.direction,
      asset_id: Number(raw.asset_id),
      signal_source_id: Number(raw.signal_source_id),
      signal_provider_id: raw.signal_provider_id ? Number(raw.signal_provider_id) : null,
      entry_price: String(raw.entry_price),
      stop_loss: String(raw.stop_loss),
      execution_type: raw.execution_type,
      confidence_level: raw.confidence_level || undefined,
      session: raw.session || undefined,
      timeframe: raw.timeframe || undefined,
      signal_time: this.toIso(raw.signal_time),
      raw_message: raw.raw_message || undefined,
    };

    const signal$ = this.signalId
      ? this.tradingSignalService.update(this.signalId, payload)
      : this.tradingSignalService.create(payload);

    signal$
      .pipe(
        switchMap((savedSignal) => {
          const tpValues: {price: string}[] = raw.take_profits;

          // Delete existing TPs first (edit mode)
          const deletes$ =
            this.existingTpIds.length > 0
              ? forkJoin(this.existingTpIds.map((id) => this.tpService.delete(id)))
              : of([]);

          return deletes$.pipe(
            switchMap(() =>
              tpValues.length > 0
                ? forkJoin(
                    tpValues.map((tp, i) =>
                      this.tpService.create({
                        trading_signal_id: savedSignal.id,
                        price: String(tp.price),
                        level: i + 1,
                      })
                    )
                  )
                : of([])
            )
          );
        })
      )
      .subscribe({
        next: () => {
          this.submitting = false;
          this.toast.success(this.signalId ? 'Trading signal updated' : 'Trading signal created');
          this.router.navigate(['/signals/trading']);
        },
        error: () => {
          this.submitting = false;
          this.toast.error('Failed to save trading signal');
        },
      });
  }

  onCancel(): void {
    this.router.navigate(['/signals/trading']);
  }

  // ================= Helpers
  private toDatetimeLocal(iso: string): string {
    if (!iso) return '';
    // Convert "2025-03-21T14:30:00Z" → "2025-03-21T14:30"
    return iso.slice(0, 16);
  }

  private toIso(datetimeLocal: string): string {
    if (!datetimeLocal) return '';
    // Convert "2025-03-21T14:30" → "2025-03-21T14:30:00Z"
    return datetimeLocal.length === 16 ? `${datetimeLocal}:00Z` : datetimeLocal;
  }
}
