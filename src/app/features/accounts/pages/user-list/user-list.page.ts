import { Component, OnInit, signal, WritableSignal } from '@angular/core';
import { Router } from '@angular/router';
import { debounceTime, Subject } from 'rxjs';
import { DatePipe } from '@angular/common';

import { User } from '@/app/features/auth/models/user.model';
import { UserService } from '@/app/features/auth/services/user.service';
import { ToastService } from '@/app/core/services/toast.service';
import { ConfirmDialogService } from '@/app/core/services/confirm-dialog.service';

@Component({
  selector: 'app-user-list',
  standalone: true,
  templateUrl: './user-list.page.html',
  imports: [DatePipe],
})
export class UserListPage implements OnInit {
  loading = signal(false);
  page = signal(1);
  pageSize = signal(10);
  search = signal<string | null>(null);
  ordering = signal<string | null>('-created_at');

  users: WritableSignal<User[]> = signal([]);
  total = signal(0);

  protected readonly Math = Math;
  private search$ = new Subject<string>();

  constructor(
    private service: UserService,
    private router: Router,
    private toast: ToastService,
    private confirm: ConfirmDialogService,
  ) {}

  ngOnInit(): void {
    this.load();
    this.search$.pipe(debounceTime(500)).subscribe(value => {
      this.search.set(value);
      this.page.set(1);
      this.load();
    });
  }

  load(): void {
    this.loading.set(true);
    const params: any = { page: this.page(), page_size: this.pageSize() };
    if (this.search()) params.search = this.search();
    if (this.ordering()) params.ordering = this.ordering();

    this.service.list(params).subscribe({
      next: res => {
        this.users.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load users');
      },
    });
  }

  onCreate(): void {
    this.router.navigate(['/accounts/users/new']);
  }

  onEdit(id: number): void {
    this.router.navigate(['/accounts/users', id]);
  }

  onDelete(id: number): void {
    this.confirm.open({
      title: 'Delete User',
      message: 'This will permanently delete the user account.',
      confirmText: 'Delete',
      confirmType: 'error',
    }).subscribe(confirmed => {
      if (!confirmed) return;
      this.service.delete(id).subscribe({
        next: () => {
          this.toast.success('User deleted');
          this.load();
        },
      });
    });
  }

  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  toggleOrdering(field: string): void {
    const current = this.ordering();
    if (current === field) this.ordering.set(`-${field}`);
    else if (current === `-${field}`) this.ordering.set(null);
    else this.ordering.set(field);
    this.load();
  }

  changePage(page: number): void {
    this.page.set(page);
    this.load();
  }

  roleClass(role: string): string {
    switch (role) {
      case 'admin': return 'badge-error';
      case 'analyst': return 'badge-warning';
      default: return 'badge-info';
    }
  }
}
