import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  username: string = '';
  password: string = '';
  showPassword: boolean = false;
  loginError: string = '';

  //Here we use the dependency injection to get the Router instance.
  constructor(private router: Router) {} 

  onLogin(): void {
    if (this.username === 'vishal' && this.password === 'vishal') {
      this.loginError = '';
      
      setTimeout(() => {
        this.router.navigate(['/home']);
      }, 300);
    } else {
      this.loginError = 'Invalid username or password.';
    }
  }
}
