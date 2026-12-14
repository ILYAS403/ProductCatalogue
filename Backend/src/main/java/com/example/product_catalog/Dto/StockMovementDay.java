package com.example.product_catalog.Dto;

import java.time.LocalDate;

public record StockMovementDay(LocalDate date, long entries, long exits) {
}
