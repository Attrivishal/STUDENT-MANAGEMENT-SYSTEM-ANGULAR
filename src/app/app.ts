import { Component } from '@angular/core';
import { RouterOutlet, RouterModule, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { routes } from './app.routes';
// Component just like a blueprint to create angular components
// routeroutlet is placeholder where different pages  will appear 
@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterModule, FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  constructor(private router: Router) {}

  isLoginRoute(): boolean {
    return this.router.url === '/login';
  }

  // Called when login form is submitted
  onSubmit(form: any) {
    if (form.valid) {
      const username = form.value.username;
      const password = form.value.password;

      console.log('Username:', username);
      console.log('Password:', password);

      alert(`Login Successful!\nUsername: ${username}\nPassword: ${password}`);
      form.reset();
    }
  }

}
