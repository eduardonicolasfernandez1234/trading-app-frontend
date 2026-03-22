import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { DatePipe } from '@angular/common';

import { Trade } from '../../../models/trade.model';
import { TradeEntry } from '../../../models/trade-entry.model';
import { TradeClose } from '../../../models/trade-close.model';
import { TradeCloseResult } from '../../../models/trade-close-result.model';
import { TradeCost } from '../../../models/trade-cost.model';
import { TradeService } from '../../../services/trade.service';
import { TradeEntryService } from '../../../services/trade-entry.service';
import { TradeCloseService } from '../../../services/trade-close.service';
import { TradeCloseResultService } from '../../../services/trade-close-result.service';
import { TradeCostService } from '../../../services/trade-cost.service';
import { ToastService } from '@/app/core/services/toast.service';
import { ConfirmDialogService } from '@/app/core/services/confirm-dialog.service';

type Panel = 'entries' | 'closes' | 'costs';

@Component({
  selector: 'app-trade-detail',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe, RouterLink],
  templateUrl: './trade-detail.page.html',
})
export class TradeDetailPage implements OnInit {
  tradeId!: number;
  trade = signal<Trade | null>(null);
  loading = signal(true);

  activePanel = signal<Panel>('entries');

  // Entry form
  entryForm!: FormGroup;
  editingEntryId = signal<number | null>(null);
  savingEntry = signal(false);

  // Close form
  closeForm!: FormGroup;
  editingCloseId = signal<number | null>(null);
  savingClose = signal(false);

  // Result form (keyed by close id)
  resultForm!: FormGroup;
  editingResultForClose = signal<number | null>(null);
  savingResult = signal(false);

  // Cost form
  costForm!: FormGroup;
  editingCostId = signal<number | null>(null);
  savingCost = signal(false);

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private tradeService: TradeService,
    private entryService: TradeEntryService,
    private closeService: TradeCloseService,
    private resultService: TradeCloseResultService,
    private costService: TradeCostService,
    private toast: ToastService,
    private confirm: ConfirmDialogService,
  ) {}

  ngOnInit(): void {
    this.tradeId = Number(this.route.snapshot.paramMap.get('id'));
    this.buildForms();
    this.loadTrade();
  }

  private buildForms(): void {
    this.entryForm = this.fb.group({
      entry_price: ['', Validators.required],
      lot_size: ['', Validators.required],
      opened_at: ['', Validators.required],
      entry_source: ['manual', Validators.required],
      external_entry_id: [''],
    });

    this.closeForm = this.fb.group({
      close_price: ['', Validators.required],
      lot_size: ['', Validators.required],
      closed_at: ['', Validators.required],
      close_reason: ['manual', Validators.required],
      external_close_id: [''],
    });

    this.resultForm = this.fb.group({
      pips_result: ['', Validators.required],
      profit_loss: ['', Validators.required],
    });

    this.costForm = this.fb.group({
      cost_type: ['commission', Validators.required],
      amount: ['', Validators.required],
      incurred_at: [''],
    });
  }

  loadTrade(): void {
    this.loading.set(true);
    this.tradeService.get(this.tradeId).subscribe({
      next: trade => {
        this.trade.set(trade);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load trade');
      },
    });
  }

  onEdit(): void {
    this.router.navigate(['/trades/new'], { queryParams: { edit: this.tradeId } });
  }

  onDelete(): void {
    this.confirm.open({
      title: 'Delete Trade',
      message: 'This will permanently delete the trade and all associated data.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.tradeService.delete(this.tradeId).subscribe({
        next: () => {
          this.toast.success('Trade deleted');
          this.router.navigate(['/trades']);
        },
      });
    });
  }

  setPanel(panel: Panel): void {
    this.activePanel.set(panel);
    this.cancelAllForms();
  }

  private cancelAllForms(): void {
    this.editingEntryId.set(null);
    this.editingCloseId.set(null);
    this.editingResultForClose.set(null);
    this.editingCostId.set(null);
  }

  private toDatetimeLocal(iso: string): string {
    return iso ? iso.substring(0, 16) : '';
  }

  private toIso(local: string): string {
    return local ? new Date(local).toISOString() : '';
  }

  // ── ENTRIES ──

  get entries(): TradeEntry[] {
    return this.trade()?.entries ?? [];
  }

  startNewEntry(): void {
    this.entryForm.reset({ entry_source: 'manual', opened_at: this.toDatetimeLocal(new Date().toISOString()) });
    this.editingEntryId.set(0); // 0 = new
  }

  startEditEntry(entry: TradeEntry): void {
    this.entryForm.patchValue({
      entry_price: entry.entry_price,
      lot_size: entry.lot_size,
      opened_at: this.toDatetimeLocal(entry.opened_at),
      entry_source: entry.entry_source,
      external_entry_id: entry.external_entry_id ?? '',
    });
    this.editingEntryId.set(entry.id);
  }

  cancelEntry(): void { this.editingEntryId.set(null); }

  saveEntry(): void {
    if (this.entryForm.invalid || this.savingEntry()) return;
    this.savingEntry.set(true);

    const raw = this.entryForm.value;
    const payload: any = {
      entry_price: raw.entry_price,
      lot_size: raw.lot_size,
      opened_at: this.toIso(raw.opened_at),
      entry_source: raw.entry_source,
      trade_id: this.tradeId,
    };
    if (raw.external_entry_id) payload.external_entry_id = raw.external_entry_id;

    const id = this.editingEntryId();
    const req$ = id && id > 0
      ? this.entryService.update(id, payload)
      : this.entryService.create(payload);

    req$.subscribe({
      next: () => {
        this.savingEntry.set(false);
        this.editingEntryId.set(null);
        this.toast.success('Entry saved');
        this.loadTrade();
      },
      error: () => { this.savingEntry.set(false); },
    });
  }

  deleteEntry(id: number): void {
    this.confirm.open({ title: 'Delete Entry', message: 'Remove this entry?', confirmText: 'Delete', confirmType: 'error' })
      .subscribe(ok => {
        if (!ok) return;
        this.entryService.delete(id).subscribe({
          next: () => { this.toast.success('Entry deleted'); this.loadTrade(); },
        });
      });
  }

  // ── CLOSES ──

  get closes(): TradeClose[] {
    return this.trade()?.closes ?? [];
  }

  startNewClose(): void {
    this.closeForm.reset({ close_reason: 'manual', closed_at: this.toDatetimeLocal(new Date().toISOString()) });
    this.editingCloseId.set(0);
  }

  startEditClose(close: TradeClose): void {
    this.closeForm.patchValue({
      close_price: close.close_price,
      lot_size: close.lot_size,
      closed_at: this.toDatetimeLocal(close.closed_at),
      close_reason: close.close_reason,
      external_close_id: close.external_close_id ?? '',
    });
    this.editingCloseId.set(close.id);
  }

  cancelClose(): void { this.editingCloseId.set(null); }

  saveClose(): void {
    if (this.closeForm.invalid || this.savingClose()) return;
    this.savingClose.set(true);

    const raw = this.closeForm.value;
    const payload: any = {
      close_price: raw.close_price,
      lot_size: raw.lot_size,
      closed_at: this.toIso(raw.closed_at),
      close_reason: raw.close_reason,
      trade_id: this.tradeId,
    };
    if (raw.external_close_id) payload.external_close_id = raw.external_close_id;

    const id = this.editingCloseId();
    const req$ = id && id > 0
      ? this.closeService.update(id, payload)
      : this.closeService.create(payload);

    req$.subscribe({
      next: () => {
        this.savingClose.set(false);
        this.editingCloseId.set(null);
        this.toast.success('Close saved');
        this.loadTrade();
      },
      error: () => { this.savingClose.set(false); },
    });
  }

  deleteClose(id: number): void {
    this.confirm.open({ title: 'Delete Close', message: 'Remove this close?', confirmText: 'Delete', confirmType: 'error' })
      .subscribe(ok => {
        if (!ok) return;
        this.closeService.delete(id).subscribe({
          next: () => { this.toast.success('Close deleted'); this.loadTrade(); },
        });
      });
  }

  // ── CLOSE RESULTS ──

  startEditResult(close: TradeClose): void {
    const r = close.result;
    this.resultForm.patchValue({
      pips_result: r?.pips_result ?? '',
      profit_loss: r?.profit_loss ?? '',
    });
    this.editingResultForClose.set(close.id);
  }

  cancelResult(): void { this.editingResultForClose.set(null); }

  saveResult(close: TradeClose): void {
    if (this.resultForm.invalid || this.savingResult()) return;
    this.savingResult.set(true);

    const payload = { ...this.resultForm.value, trade_close_id: close.id };
    const req$ = close.result?.id
      ? this.resultService.update(close.result.id, payload)
      : this.resultService.create(payload);

    req$.subscribe({
      next: () => {
        this.savingResult.set(false);
        this.editingResultForClose.set(null);
        this.toast.success('Result saved');
        this.loadTrade();
      },
      error: () => { this.savingResult.set(false); },
    });
  }

  deleteResult(resultId: number): void {
    this.confirm.open({ title: 'Delete Result', message: 'Remove this result?', confirmText: 'Delete', confirmType: 'error' })
      .subscribe(ok => {
        if (!ok) return;
        this.resultService.delete(resultId).subscribe({
          next: () => { this.toast.success('Result deleted'); this.loadTrade(); },
        });
      });
  }

  // ── COSTS ──

  get costs(): TradeCost[] {
    return this.trade()?.costs ?? [];
  }

  startNewCost(): void {
    this.costForm.reset({ cost_type: 'commission' });
    this.editingCostId.set(0);
  }

  startEditCost(cost: TradeCost): void {
    this.costForm.patchValue({
      cost_type: cost.cost_type,
      amount: cost.amount,
      incurred_at: cost.incurred_at ? this.toDatetimeLocal(cost.incurred_at) : '',
    });
    this.editingCostId.set(cost.id);
  }

  cancelCost(): void { this.editingCostId.set(null); }

  saveCost(): void {
    if (this.costForm.invalid || this.savingCost()) return;
    this.savingCost.set(true);

    const raw = this.costForm.value;
    const payload: any = {
      cost_type: raw.cost_type,
      amount: raw.amount,
      trade_id: this.tradeId,
    };
    if (raw.incurred_at) payload.incurred_at = this.toIso(raw.incurred_at);

    const id = this.editingCostId();
    const req$ = id && id > 0
      ? this.costService.update(id, payload)
      : this.costService.create(payload);

    req$.subscribe({
      next: () => {
        this.savingCost.set(false);
        this.editingCostId.set(null);
        this.toast.success('Cost saved');
        this.loadTrade();
      },
      error: () => { this.savingCost.set(false); },
    });
  }

  deleteCost(id: number): void {
    this.confirm.open({ title: 'Delete Cost', message: 'Remove this cost?', confirmText: 'Delete', confirmType: 'error' })
      .subscribe(ok => {
        if (!ok) return;
        this.costService.delete(id).subscribe({
          next: () => { this.toast.success('Cost deleted'); this.loadTrade(); },
        });
      });
  }
}
