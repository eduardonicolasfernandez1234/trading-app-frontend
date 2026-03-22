import { Component, OnInit } from '@angular/core';
import { AbstractControl, FormBuilder, FormGroup, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';

import { AuthService } from '../../services/auth.service';
import { ToastService } from '@/app/core/services/toast.service';

function passwordsMatch(control: AbstractControl): ValidationErrors | null {
  const password = control.get('password')?.value;
  const confirm = control.get('confirm_password')?.value;
  return password === confirm ? null : { passwordsMismatch: true };
}

@Component({
  selector: 'app-register-page',
  standalone: true,
  imports: [ReactiveFormsModule, RouterModule],
  templateUrl: './register.page.html',
})
export class RegisterPage implements OnInit {
  form!: FormGroup;
  loading = false;
  showPassword = false;

  readonly roles = [
    { value: 'trader', label: 'Trader' },
    { value: 'analyst', label: 'Analyst' },
    { value: 'admin', label: 'Admin' },
  ];

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private auth: AuthService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.router.navigate(['/dashboard']);
      return;
    }

    this.form = this.fb.group(
      {
        email: ['', [Validators.required, Validators.email]],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirm_password: ['', Validators.required],
        role: ['trader', Validators.required],
      },
      { validators: passwordsMatch }
    );
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading) return;

    this.loading = true;
    const { email, password, confirm_password, role } = this.form.value;

    this.auth.register(email, password, confirm_password, role).subscribe({
      next: () => {
        // Auto-login after successful registration
        this.auth.login(email, password).subscribe({
          next: () => this.router.navigate(['/dashboard']),
          error: () => {
            this.loading = false;
            this.toast.success('Account created! Please sign in.');
            this.router.navigate(['/auth/login']);
          },
        });
      },
      error: () => {
        this.loading = false;
        this.toast.error('Failed to create account. The email may already be in use.');
      },
    });
  }
}
