import {Component, OnInit} from '@angular/core';
import {FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators,} from '@angular/forms';
import {ActivatedRoute, Router} from '@angular/router';

import {SignalSource} from '@/app/features/signals/models/signal-source.model';
import {SignalProvider} from '@/app/features/signals/models/signal-provider.model';
import {TradingSignal} from '@/app/features/signals/models/trading-signal.model';
import {TradingSignalPayload} from '@/app/features/signals/payload/trading-signal.payload';

import {TradingSignalService} from '@/app/features/signals/services/trading-signal.service';
import {SignalSourceService} from '@/app/features/signals/services/signal-source.service';
import {SignalProviderService} from '@/app/features/signals/services/signal-provider.service';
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
  sources: SignalSource[] = [];
  providers: SignalProvider[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private tradingSignalService: TradingSignalService,
    private sourceService: SignalSourceService,
    private providerService: SignalProviderService,
    private toast: ToastService
  ) {
  }

  ngOnInit(): void {
    this.buildForm();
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
        this.loadProviders(sourceId);
      }
    });
  }

  private buildForm(): void {
    this.form = this.fb.group({
      direction: ['', Validators.required],
      asset_id: [null, Validators.required],
      signal_source_id: [null, Validators.required],
      signal_provider_id: [null],

      entry_price: [0, [Validators.required, Validators.min(0)]],
      stop_loss: [0, [Validators.required, Validators.min(0)]],

      take_profits: this.fb.array([]),

      execution_type: ['MARKET', Validators.required],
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
        price: [0, [Validators.required, Validators.min(0)]],
      })
    );
  }

  removeTakeProfit(index: number): void {
    if (this.takeProfits.length <= 1) return;
    this.takeProfits.removeAt(index);
  }

  loadSources(): void {
    this.sourceService.list({page_size: 100}).subscribe({
      next: (res) => (this.sources = res.results),
    });
  }

  loadProviders(sourceId: number): void {
    this.providerService.list({signal_source: sourceId}).subscribe({
      next: (res) => (this.providers = res.results),
    });
  }

  loadSignal(id: number): void {
    this.loading = true;

    this.tradingSignalService.get(id).subscribe({
      next: (signal: TradingSignal) => {
        this.form.patchValue({
          direction: signal.direction,
          asset_id: null,
          signal_source_id: signal.signal_source.id,
          signal_provider_id: signal.signal_provider?.id ?? null,
          entry_price: signal.entry_price,
          stop_loss: signal.stop_loss,
          execution_type: signal.execution_type,
          confidence_level: signal.confidence_level,
          session: signal.session,
          timeframe: signal.timeframe,
          signal_time: signal.signal_time,
          raw_message: signal.raw_message,
        });

        this.loadProviders(signal.signal_source.id);
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to load trading signal');
      },
    });
  }

  onSelectDirection(direction: 'BUY' | 'SELL'): void {
    this.form.get('direction')?.setValue(direction);
    this.onSubmit();
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting = true;
    const payload: TradingSignalPayload = this.form.value;

    const request$ = this.signalId
      ? this.tradingSignalService.update(this.signalId, payload)
      : this.tradingSignalService.create(payload);

    request$.subscribe({
      next: () => {
        this.submitting = false;
        this.toast.success(
          this.signalId ? 'Trading signal updated' : 'Trading signal created'
        );
        this.router.navigate(['/signals']);
      },
      error: () => {
        this.submitting = false;
        this.toast.error('Failed to save trading signal');
      },
    });
  }

  onCancel(): void {
    this.router.navigate(['/signals']);
  }
}
