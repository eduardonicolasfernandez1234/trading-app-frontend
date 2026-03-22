import { Component, inject } from '@angular/core';
import { RouterModule, RouterOutlet } from '@angular/router';
import { NgIconComponent } from '@ng-icons/core';
import { AuthService } from '@/app/features/auth/services/auth.service';
import { ThemeService } from '@/app/core/services/theme.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterModule, RouterOutlet, NgIconComponent],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.css',
})
export class MainLayout {
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);

  onLogout(): void {
    this.auth.logout();
  }
}
