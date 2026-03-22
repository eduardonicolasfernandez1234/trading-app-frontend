import {Component, inject, OnInit} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ToastComponent } from '@/app/core/layout/toast/toast.component';
import { ConfirmDialogComponent } from '@/app/core/layout/confirm-dialog/confirm-dialog.component';
import {ThemeService} from '@/app/core/services/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastComponent, ConfirmDialogComponent],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private theme = inject(ThemeService);

  ngOnInit(): void {
    this.theme.init();
  }
}
