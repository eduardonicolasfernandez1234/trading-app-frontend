import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';

import { UserService } from '@/app/features/auth/services/user.service';
import { ToastService } from '@/app/core/services/toast.service';

@Component({
  selector: 'app-user-form',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './user-form.page.html',
})
export class UserFormPage implements OnInit {
  form!: FormGroup;
  userId: number | null = null;
  submitting = false;
  showPassword = false;

  readonly roles = ['trader', 'analyst', 'admin'];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private service: UserService,
    private toast: ToastService,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      role: ['trader', Validators.required],
      is_active: [true],
      is_staff: [false],
      password: [''],
      password2: [''],
    });

    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.userId = Number(id);
      // In edit mode password is optional
      this.service.get(this.userId).subscribe({
        next: user => {
          this.form.patchValue({
            email: user.email,
            role: user.role,
            is_active: user.is_active,
            is_staff: user.is_staff,
          });
        },
      });
    } else {
      // In create mode password is required
      this.form.get('password')!.setValidators([Validators.required, Validators.minLength(8)]);
      this.form.get('password2')!.setValidators([Validators.required]);
      this.form.get('password')!.updateValueAndValidity();
      this.form.get('password2')!.updateValueAndValidity();
    }
  }

  onSubmit(): void {
    if (this.form.invalid || this.submitting) return;

    const raw = this.form.value;

    if (!this.userId && raw.password !== raw.password2) {
      this.toast.error('Passwords do not match');
      return;
    }

    this.submitting = true;

    const payload: any = {
      email: raw.email,
      role: raw.role,
      is_active: raw.is_active,
      is_staff: raw.is_staff,
    };
    if (!this.userId) {
      payload.password = raw.password;
      payload.password2 = raw.password2;
    } else if (raw.password) {
      payload.password = raw.password;
      if (raw.password2) payload.password2 = raw.password2;
    }

    const request$ = this.userId
      ? this.service.update(this.userId, payload)
      : this.service.create(payload);

    request$.subscribe({
      next: () => {
        this.toast.success(this.userId ? 'User updated' : 'User created');
        this.router.navigate(['/accounts/users']);
      },
      error: () => { this.submitting = false; },
    });
  }

  onCancel(): void {
    this.router.navigate(['/accounts/users']);
  }
}
