import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface RegisterRequest {
  email: string;
  password?: string;
  role: 'RETAILER' | 'SUPPLIER';
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export interface AuthResponse {
  token?: string;
  jwt?: string;
  accessToken?: string;
  message?: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private baseUrl = 'http://localhost:8080/api/auth';
  
  // Note: Standard endpoint is /api/auth/register, but user specified /api/aurh/register. 
  // We point to /api/auth/register but allow easy override here.
  private registrationUrl = 'http://localhost:8080/api/auth/register'; 

  private pendingVerificationEmail: string | null = null;

  constructor(private http: HttpClient) {}

  setPendingEmail(email: string): void {
    this.pendingVerificationEmail = email;
    if (typeof window !== 'undefined') {
      localStorage.setItem('pending_verification_email', email);
    }
  }

  getPendingEmail(): string {
    if (this.pendingVerificationEmail) {
      return this.pendingVerificationEmail;
    }
    if (typeof window !== 'undefined') {
      return localStorage.getItem('pending_verification_email') || '';
    }
    return '';
  }

  clearPendingEmail(): void {
    this.pendingVerificationEmail = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('pending_verification_email');
    }
  }

  register(data: RegisterRequest): Observable<any> {
    return this.http.post<any>(this.registrationUrl, data);
  }

  verifyOtp(email: string, otp: string): Observable<any> {
    const payload = { email, otp };
    return this.http.post<any>(`${this.baseUrl}/verify`, payload);
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.baseUrl}/login`, data).pipe(
      tap(response => {
        const token = response.token || response.jwt || response.accessToken;
        if (token && typeof window !== 'undefined') {
          localStorage.setItem('auth_token', token);
          localStorage.setItem('user_email', data.email);
        }
      })
    );
  }

  logout(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_email');
    }
  }

  getToken(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('auth_token');
    }
    return null;
  }

  getUserEmail(): string | null {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('user_email');
    }
    return null;
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }
}
