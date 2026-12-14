export interface StockMovementDay {
  date: string;
  entries: number;
  exits: number;
}

export interface DashboardData {
  productCount: number;
  categoryCount: number;
  lowStockCount: number;
  outOfStockCount: number;
  inStockCount: number;
  productGrowthPercent: number;
  stockMovements: StockMovementDay[];
  productCreationFallback: boolean;
}
