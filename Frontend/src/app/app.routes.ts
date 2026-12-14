import { Routes } from '@angular/router';
import { Home } from './pages/home/home';
import { Login } from './pages/login/login';
import { ProductForm } from './components/product-form/product-form';
import { ProductDetail } from './pages/product-detail/product-detail';
import { DashboardPage } from './pages/dashboard/dashboard-page';
import { authGuard, loginGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'login'
  },
  {
    path: 'login',
    component: Login,
    canActivate: [loginGuard]
  },
  {
    path: 'dashboard',
    component: DashboardPage,
    canActivate: [authGuard]
  },
  {
    path: 'products/new',
    component: ProductForm,
    canActivate: [authGuard]
  },
  {
    path: 'products/:id',
    component: ProductDetail,
    canActivate: [authGuard]
  },
  {
    path: 'products',
    component: Home,
    canActivate: [authGuard]
  },
  {
    path: '**',
    redirectTo: 'login'
  }
];
