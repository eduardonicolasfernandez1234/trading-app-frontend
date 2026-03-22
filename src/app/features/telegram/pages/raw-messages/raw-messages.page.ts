import {Component, OnInit, signal} from '@angular/core';
import {DatePipe} from '@angular/common';
import {Subject} from 'rxjs';
import {debounceTime} from 'rxjs/operators';
import {NgIconComponent} from '@ng-icons/core';

import {RawMessage} from '../../models/raw-message.model';
import {RawMessageService} from '../../services/raw-message.service';
import {ToastService} from '@/app/core/services/toast.service';

@Component({
  selector: 'app-raw-messages-page',
  standalone: true,
  imports: [DatePipe, NgIconComponent],
  templateUrl: './raw-messages.page.html',
})
export class RawMessagesPage implements OnInit {
  messages = signal<RawMessage[]>([]);
  loading = signal(false);
  total = signal(0);
  page = signal(1);
  pageSize = signal(20);
  expandedId = signal<number | null>(null);

  private search$ = new Subject<string>();
  searchTerm = signal('');

  protected readonly Math = Math;

  constructor(
    private rawMessageService: RawMessageService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.load();
    this.search$.pipe(debounceTime(400)).subscribe((val) => {
      this.searchTerm.set(val);
      this.page.set(1);
      this.load();
    });
  }

  load(): void {
    this.loading.set(true);
    const params: any = {
      page: this.page(),
      page_size: this.pageSize(),
      ordering: '-message_date',
    };
    if (this.searchTerm()) params.search = this.searchTerm();

    this.rawMessageService.list(params).subscribe({
      next: (res) => {
        this.messages.set(res.results);
        this.total.set(res.count);
        this.loading.set(false);
      },
      error: () => {
        this.loading.set(false);
        this.toast.error('Failed to load raw messages');
      },
    });
  }

  onSearch(value: string): void {
    this.search$.next(value.trim());
  }

  toggleExpand(id: number): void {
    this.expandedId.set(this.expandedId() === id ? null : id);
  }

  changePage(page: number): void {
    this.page.set(page);
    this.load();
  }
}
