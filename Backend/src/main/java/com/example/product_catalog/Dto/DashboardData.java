package com.example.product_catalog.Dto;

import java.util.List;

public record DashboardData(
        long productCount,
        long categoryCount,
        long lowStockCount,
        long outOfStockCount,
        long inStockCount,
        double productGrowthPercent,
        List<StockMovementDay> stockMovements,
        boolean productCreationFallback) {
}
