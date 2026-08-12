import { HttpClient } from '@angular/common/http';
import { Injectable, inject, signal } from '@angular/core';
import { Observable, catchError, map, of, tap } from 'rxjs';
import { Router } from '@angular/router';
import { I18nService } from './i18n.service';
import { Language, User } from './models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly i18n = inject(I18nService);
  readonly user = signal<User | null>(null);

  ensureCsrf(): Observable<boolean> {
    return this.http.get('/api/auth/csrf').pipe(
      map(() => true),
      catchError(() => of(false)),
    );
  }
  loadCurrent(): Observable<User | null> {
    return this.http.get<User>('/api/auth/me').pipe(
      tap((user) => this.use(user)),
      catchError(() => of(null)),
    );
  }
  login(email: string, password: string): Observable<User> {
    return this.http
      .post<User>('/api/auth/login', { email, password })
      .pipe(tap((user) => this.use(user)));
  }
  register(
    displayName: string,
    email: string,
    password: string,
    language: Language,
  ): Observable<User> {
    return this.http
      .post<User>('/api/auth/register', { displayName, email, password, language })
      .pipe(tap((user) => this.use(user)));
  }
  logout(): void {
    this.http
      .post('/api/auth/logout', {})
      .pipe(catchError(() => of(null)))
      .subscribe(() => {
        this.user.set(null);
        void this.router.navigate(['/']);
      });
  }
  updateSettings(
    value: Pick<User, 'displayName' | 'language' | 'timezone' | 'emailNotificationsEnabled'>,
  ): Observable<User> {
    return this.http.patch<User>('/api/users/me', value).pipe(tap((user) => this.use(user)));
  }
  private use(user: User): void {
    this.user.set(user);
    this.i18n.setLanguage(user.language);
    this.ensureCsrf().subscribe();
  }
}
