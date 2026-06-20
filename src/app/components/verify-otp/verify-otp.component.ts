import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-verify-otp',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="auth-container">
      <div class="auth-card">
        <h2 class="auth-title">Verify OTP</h2>
        <p class="auth-subtitle">Enter the 6-digit code sent to {{ email }}</p>
        
        <form [formGroup]="otpForm" (ngSubmit)="onSubmit()" class="auth-form">
          <div class="form-group">
            <input 
              type="text" 
              formControlName="otp" 
              class="form-control" 
              placeholder="000000" 
              maxlength="6"
            >
          </div>
          <button type="submit" class="btn btn-primary" [disabled]="otpForm.invalid || isLoading">
            {{ isLoading ? 'Verifying...' : 'Verify' }}
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .auth-container { display: flex; justify-content: center; align-items: center; min-height: 100vh; }
    .auth-card { width: 100%; max-width: 400px; padding: 2rem; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
    .auth-title { text-align: center; margin-bottom: 1rem; }
    .auth-subtitle { text-align: center; margin-bottom: 1.5rem; }
    .form-group { margin-bottom: 1rem; }
    .form-control { width: 100%; padding: 0.5rem; border: 1px solid #ccc; border-radius: 4px; }
    .btn-primary { width: 100%; padding: 0.75rem; background-color: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
    .btn-primary:disabled { background-color: #ccc; }
  `]
})
export class VerifyOtpComponent implements OnInit {
  otpForm!: FormGroup;
  email: string = '';
  isLoading = false;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.email = this.authService.getPendingEmail();
    if (!this.email) {
      this.router.navigate(['/signup']);
      return;
    }

    this.otpForm = this.fb.group({
      otp: ['', [Validators.required, Validators.pattern('^[0-9]{6}$')]]
    });
  }

  onSubmit(): void {
    if (this.otpForm.invalid) return;

    this.isLoading = true;
    this.authService.verifyOtp(this.email, this.otpForm.value.otp).subscribe({
      next: () => {
        this.isLoading = false;
        this.authService.clearPendingEmail();
        localStorage.setItem('otp_verified', 'true');
        this.router.navigate(['/login']);
      },
      error: () => {
        this.isLoading = false;
        alert('Invalid OTP. Please try again.');
      }
    });
  }
}
