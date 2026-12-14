import { Component, OnDestroy, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar implements OnInit, OnDestroy {
  isLoggedIn = false;
  private navigationSubscription?: Subscription;

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.updateLoginState();
    this.navigationSubscription = this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe(() => this.updateLoginState());
  }

  ngOnDestroy(): void {
    this.navigationSubscription?.unsubscribe();
  }

  logout(): void {
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('token');
    }
    this.isLoggedIn = false;
    this.router.navigate(['/login']);
  }

  private updateLoginState(): void {
    if (typeof localStorage === 'undefined') {
      this.isLoggedIn = false;
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      this.isLoggedIn = false;
      return;
    }

    try {
      const payloadPart = token.split('.')[1];
      if (!payloadPart) {
        throw new Error('Invalid JWT');
      }
      const payload = JSON.parse(atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/')));
      const isExpired = typeof payload.exp === 'number' && payload.exp * 1000 <= Date.now();
      this.isLoggedIn = !isExpired;
      if (isExpired) {
        localStorage.removeItem('token');
      }
    } catch {
      this.isLoggedIn = false;
      localStorage.removeItem('token');
    }
  }
}
