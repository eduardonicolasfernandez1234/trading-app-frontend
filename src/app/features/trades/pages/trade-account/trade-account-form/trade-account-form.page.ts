import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { TradeAccountService } from '../../../services/trade-account.service';
import { ToastService } from '@/app/core/services/toast.service';

@Component({
  selector: 'app-trade-account-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './trade-account-form.page.html',
})
export class TradeAccountFormPage implements OnInit {
  form!: FormGroup;
  accountId: number | null = null;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private service: TradeAccountService,
    private toast: ToastService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      name: ['', Validators.required],
      broker: ['', Validators.required],
      initial_balance: ['0.00', Validators.required],
      currency: ['USD', Validators.required],
      is_demo: [false],
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.accountId = Number(id);
      this.service.get(this.accountId).subscribe({
        next: acc => this.form.patchValue({
          name: acc.name,
          broker: acc.broker,
          initial_balance: acc.initial_balance,
          currency: acc.currency,
          is_demo: acc.is_demo,
        }),
      });
    }
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;
    this.submitting = true;

    const request$ = this.accountId
      ? this.service.update(this.accountId, this.form.value)
      : this.service.create(this.form.value);

    request$.subscribe({
      next: () => {
        this.toast.success(this.accountId ? 'Account updated' : 'Account created');
        this.router.navigate(['/trades/accounts']);
      },
      error: () => { this.submitting = false; },
    });
  }

  onCancel(): void {
    this.router.navigate(['/trades/accounts']);
  }
}
