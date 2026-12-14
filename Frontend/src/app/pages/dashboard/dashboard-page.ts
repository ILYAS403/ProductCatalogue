import { Component } from '@angular/core';
import { Dashboard } from '../../components/dashboard/dashboard';

@Component({
  selector: 'app-dashboard-page',
  imports: [Dashboard],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.css'
})
export class DashboardPage {}
