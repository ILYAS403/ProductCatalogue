import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { DashboardData, StockMovementDay } from '../../models/dashboard';
import { DashboardService } from '../../services/dashboard-service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {
  selectedDays: 7 | 30 = 7;
  dashboardData: DashboardData | null = null;
  isLoading = true;
  errorMessage = '';

  constructor(
    private dashboardService: DashboardService,
    private changeDetector: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
  }

  selectPeriod(days: 7 | 30): void {
    if (this.selectedDays !== days) {
      this.selectedDays = days;
      this.loadDashboard();
    }
  }

  loadDashboard(): void {
    this.isLoading = true;
    this.errorMessage = '';
    this.dashboardService.getDashboard(this.selectedDays).subscribe({
      next: data => {
        this.dashboardData = data;
        this.isLoading = false;
        this.changeDetector.markForCheck();
      },
      error: error => {
        console.error('Error loading dashboard:', error);
        this.errorMessage = 'Impossible de charger les données du tableau de bord.';
        this.isLoading = false;
        this.changeDetector.markForCheck();
      }
    });
  }

  get stockTotal(): number {
    if (!this.dashboardData) {
      return 0;
    }
    return this.dashboardData.inStockCount
      + this.dashboardData.lowStockCount
      + this.dashboardData.outOfStockCount;
  }

  stockWidth(count: number): number {
    return this.stockTotal === 0 ? 0 : (count / this.stockTotal) * 100;
  }

  get movementScale(): number {
    const values = this.dashboardData?.stockMovements.flatMap(day => [day.entries, day.exits]) ?? [];
    const maximum = Math.max(0, ...values);
    return Math.max(5, Math.ceil(maximum / 5) * 5);
  }

  get movementTicks(): number[] {
    const ticks: number[] = [];
    for (let tick = this.movementScale; tick >= 0; tick -= 5) {
      ticks.push(tick);
    }
    return ticks;
  }

  barHeight(value: number): number {
    return value === 0 ? 0 : Math.max(2, (value / this.movementScale) * 100);
  }

  dayLabel(day: StockMovementDay): string {
    const date = new Date(`${day.date}T12:00:00`);
    return new Intl.DateTimeFormat('fr-FR', {
      weekday: this.selectedDays === 7 ? 'short' : undefined,
      day: this.selectedDays === 30 ? 'numeric' : undefined
    }).format(date).replace('.', '');
  }

  get growthLabel(): string {
    const growth = Math.round(this.dashboardData?.productGrowthPercent ?? 0);
    return `${growth > 0 ? '+' : ''}${growth}%`;
  }
}
