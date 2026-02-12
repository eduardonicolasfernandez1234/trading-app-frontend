import {Component, signal, effect} from '@angular/core';
import {ToastService, ToastMessage} from '@/app/core/services/toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  templateUrl: './toast.component.html',
})
export class ToastComponent {

  toasts = signal<ToastMessage[]>([]);

  constructor(private toast: ToastService) {
    effect(() => {
      this.toast.stream$.subscribe((toast) => {
        this.toasts.update((current) => [...current, toast]);

        const duration = toast.type === 'error' ? 4000 : 2500;

        setTimeout(() => {
          this.remove(toast.id);
        }, duration);
      });
    });
  }

  remove(id: number): void {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }
}
