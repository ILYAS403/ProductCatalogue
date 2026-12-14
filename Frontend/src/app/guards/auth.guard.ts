import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

function hasValidToken(): boolean {
  if (typeof localStorage === 'undefined') {
    return false;
  }

  const token = localStorage.getItem('token');
  if (!token) {
    return false;
  }

  try {
    const payloadPart = token.split('.')[1];
    if (!payloadPart) {
      return false;
    }

    const payload = JSON.parse(atob(payloadPart.replace(/-/g, '+').replace(/_/g, '/')));
    return typeof payload.exp !== 'number' || payload.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

export const authGuard: CanActivateFn = () => {
  const router = inject(Router);
  return hasValidToken()
    ? true
    : router.createUrlTree(['/login']);
};

export const loginGuard: CanActivateFn = () => {
  return hasValidToken() ? inject(Router).createUrlTree(['/products']) : true;
};
