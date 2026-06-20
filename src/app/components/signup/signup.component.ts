import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule, AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService, RegisterRequest } from '../../services/auth.service';

export function passwordValidator(): ValidatorFn {
  return (control: AbstractControl): ValidationErrors | null => {
    const value = control.value;
    if (!value) return null;
    const hasUpperCase = /[A-Z]+/.test(value);
    const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]+/.test(value);
    const minLength = value.length >= 6;
    return minLength && hasUpperCase && hasSpecialChar ? null : { passwordStrength: true };
  };
}

export function matchValidator(controlName: string, matchingControlName: string): ValidatorFn {
  return (formGroup: AbstractControl): ValidationErrors | null => {
    const control = formGroup.get(controlName);
    const matchingControl = formGroup.get(matchingControlName);
    if (matchingControl?.errors && !matchingControl.errors['mustMatch']) return null;
    if (control?.value !== matchingControl?.value) {
      matchingControl?.setErrors({ mustMatch: true });
      return { mustMatch: true };
    }
    matchingControl?.setErrors(null);
    return null;
  };
}

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './signup.component.html',
  styleUrls: ['./signup.component.css']
})
export class SignupComponent implements OnInit {
  signupForm!: FormGroup;
  isLoading = false;
  errorMessage: string | null = null;
  showPassword = false;

  roles = [
    { value: 'RETAILER', label: 'Retailer', icon: 'shopping-cart' },
    { value: 'SUPPLIER', label: 'Supplier', icon: 'truck' }
  ];

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.signupForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, passwordValidator()]],
      confirmPassword: ['', [Validators.required]],
      role: ['RETAILER', [Validators.required]]
    }, { validators: matchValidator('password', 'confirmPassword') });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  selectRole(role: string): void {
    this.signupForm.get('role')?.setValue(role);
  }

  onSubmit(): void {
    if (this.signupForm.invalid) {
      this.signupForm.markAllAsTouched();
      return;
    }

    this.signupForm.disable();
    this.isLoading = true;
    this.errorMessage = null;

    const { email, password, role } = this.signupForm.value;
    const registrationData: RegisterRequest = { email, password, role };

    this.authService.register(registrationData).subscribe({
      next: (response) => {
        this.isLoading = false;
        this.authService.setPendingEmail(email);
        this.router.navigate(['/verify-otp']);
      },
      error: (error) => {
        this.isLoading = false;
        this.signupForm.enable();
        console.error('Registration error:', error);
        this.errorMessage = error.error?.message || 'An error occurred during registration. Please try again.';
      }
    });
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.signupForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }
}
