import { Injectable, signal, computed } from '@angular/core';
import { HttpBackend, HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, BehaviorSubject, throwError, filter, take, switchMap, tap, map, catchError } from 'rxjs';

import { environment } from '@/environments/environment';
import { AuthToken } from '../models/auth-token.model';
import { CurrentUser } from '../models/current-user.model';
import { User } from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly ACCESS_KEY = 'trading_access';
  private readonly REFRESH_KEY = 'trading_refresh';
  private readonly USER_KEY = 'trading_user';

  // HttpClient que bypasea todos los interceptors — usado para login/refresh/logout
  private readonly http: HttpClient;

  private readonly _currentUser = signal<CurrentUser | null>(this.loadStoredUser());
  readonly currentUser = this._currentUser.asReadonly();
  readonly isAuthenticated = computed(() => !!this._currentUser());

  private isRefreshing = false;
  private readonly refreshSubject = new BehaviorSubject<string | null>(null);

  constructor(httpBackend: HttpBackend, private router: Router) {
    this.http = new HttpClient(httpBackend);
  }

  // ---- Auth actions ----

  login(email: string, password: string): Observable<CurrentUser> {
    return this.http
      .post<AuthToken>(`${environment.apiUrl}/accounts/token/`, { email, password })
      .pipe(
        tap((tokens) => this.storeTokens(tokens)),
        map((tokens) => {
          // Backend returns id/email/role directly in the token response
          const user: CurrentUser = {
            id: tokens.id ?? this.decodePayload(tokens.access).user_id,
            email: tokens.email ?? email,
            role: tokens.role ?? 'trader',
          };
          this.setUser(user);
          return user;
        })
      );
  }

  register(email: string, password: string, password2: string, role: string = 'trader'): Observable<User> {
    return this.http.post<User>(`${environment.apiUrl}/accounts/users/register/`, {
      email,
      password,
      password2,
      role,
    });
  }

  logout(): void {
    const refresh = this.getRefreshToken();

    // Blacklist the refresh token on the server (best effort)
    if (refresh) {
      this.http
        .post(
          `${environment.apiUrl}/accounts/users/logout/`,
          { refresh },
          { headers: { Authorization: `Bearer ${this.getAccessToken() ?? ''}` } }
        )
        .subscribe({ error: () => {} }); // ignore errors — always clear local state
    }

    this.clearSession();
  }

  // Llamado por el auth interceptor cuando recibe 401
  refresh(): Observable<string> {
    if (this.isRefreshing) {
      return this.refreshSubject.pipe(
        filter((token): token is string => token !== null),
        take(1)
      );
    }

    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      this.clearSession();
      return throwError(() => new Error('No refresh token'));
    }

    this.isRefreshing = true;
    this.refreshSubject.next(null);

    return this.http
      .post<{ access: string; refresh?: string }>(`${environment.apiUrl}/accounts/token/refresh/`, {
        refresh: refreshToken,
      })
      .pipe(
        tap((res) => {
          this.isRefreshing = false;
          localStorage.setItem(this.ACCESS_KEY, res.access);
          // Backend rotates refresh token — store new one if returned
          if (res.refresh) {
            localStorage.setItem(this.REFRESH_KEY, res.refresh);
          }
          this.refreshSubject.next(res.access);
        }),
        map((res) => res.access),
        catchError((err) => {
          this.isRefreshing = false;
          this.refreshSubject.next(null);
          this.clearSession();
          return throwError(() => err);
        })
      );
  }

  // Actualiza el usuario almacenado (ej. después de editar perfil)
  updateStoredUser(user: Pick<User, 'id' | 'email' | 'role'>): void {
    const current: CurrentUser = { id: user.id, email: user.email, role: user.role };
    localStorage.setItem(this.USER_KEY, JSON.stringify(current));
    this._currentUser.set(current);
  }

  // ---- Token helpers ----

  getAccessToken(): string | null {
    return localStorage.getItem(this.ACCESS_KEY);
  }

  getRefreshToken(): string | null {
    return localStorage.getItem(this.REFRESH_KEY);
  }

  // ---- Private ----

  private clearSession(): void {
    localStorage.removeItem(this.ACCESS_KEY);
    localStorage.removeItem(this.REFRESH_KEY);
    localStorage.removeItem(this.USER_KEY);
    this._currentUser.set(null);
    this.router.navigate(['/auth/login']);
  }

  private setUser(user: CurrentUser): void {
    localStorage.setItem(this.USER_KEY, JSON.stringify(user));
    this._currentUser.set(user);
  }

  private storeTokens(tokens: AuthToken): void {
    localStorage.setItem(this.ACCESS_KEY, tokens.access);
    localStorage.setItem(this.REFRESH_KEY, tokens.refresh);
  }

  private loadStoredUser(): CurrentUser | null {
    const token = localStorage.getItem(this.ACCESS_KEY);
    const userJson = localStorage.getItem(this.USER_KEY);
    if (!token || !userJson) return null;

    try {
      const payload = this.decodePayload(token);
      if (payload.exp * 1000 < Date.now()) return null;
      return JSON.parse(userJson) as CurrentUser;
    } catch {
      return null;
    }
  }

  private decodePayload(token: string): any {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    return JSON.parse(window.atob(base64));
  }
}
