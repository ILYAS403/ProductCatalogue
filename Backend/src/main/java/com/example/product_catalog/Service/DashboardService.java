package com.example.product_catalog.Service;

import com.example.product_catalog.Dto.DashboardData;
import com.example.product_catalog.Dto.StockMovementDay;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.sql.Date;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class DashboardService {

    private final JdbcTemplate jdbcTemplate;

    public DashboardService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public DashboardData getDashboard(int days) {
        long productCount = count("SELECT COUNT(*) FROM public.products");
        long categoryCount = count("SELECT COUNT(*) FROM public.categories");
        long lowStockCount = count("SELECT COUNT(*) FROM public.products WHERE stock > 0 AND stock <= 10");
        long outOfStockCount = count("SELECT COUNT(*) FROM public.products WHERE stock = 0");
        long inStockCount = count("SELECT COUNT(*) FROM public.products WHERE stock > 10");

        long[] periodCounts = jdbcTemplate.queryForObject("""
                SELECT
                    COUNT(*) FILTER (
                        WHERE created_at >= CURRENT_TIMESTAMP - (CAST(? AS INTEGER) * INTERVAL '1 day')
                    ) AS recent_count,
                    COUNT(*) FILTER (
                        WHERE created_at < CURRENT_TIMESTAMP - (CAST(? AS INTEGER) * INTERVAL '1 day')
                          AND created_at >= CURRENT_TIMESTAMP - (CAST(? AS INTEGER) * INTERVAL '2 day')
                    ) AS previous_count
                FROM public.products
                """, (resultSet, rowNumber) -> new long[] {
                    resultSet.getLong("recent_count"),
                    resultSet.getLong("previous_count")
                }, days, days, days);

        double growthPercent = periodCounts[1] == 0
                ? 0
                : ((periodCounts[0] - periodCounts[1]) * 100.0) / periodCounts[1];

        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(days - 1L);
        // The 7-day view spans from the start of the week through tomorrow,
        // so it contains eight calendar dates (Dec 7–14 in the requested view).
        LocalDate endDate = days == 7 ? today.plusDays(1) : today;
        Map<LocalDate, StockMovementDay> movementByDate = new HashMap<>();
        jdbcTemplate.query("""
                SELECT CAST(created_at AS DATE) AS movement_day,
                       SUM(CASE WHEN UPPER(TRIM(type)) IN ('IN', 'ENTRY', 'ENTREE', 'RECEIPT')
                                THEN quantity ELSE 0 END) AS entries,
                       SUM(CASE WHEN UPPER(TRIM(type)) IN ('OUT', 'EXIT', 'SORTIE', 'ISSUE')
                                THEN quantity ELSE 0 END) AS exits
                FROM public.stock_movements
                WHERE created_at >= ?
                  AND created_at < CAST(? AS DATE) + INTERVAL '1 day'
                GROUP BY CAST(created_at AS DATE)
                ORDER BY movement_day
                """, resultSet -> {
            Date sqlDate = resultSet.getDate("movement_day");
            LocalDate date = sqlDate.toLocalDate();
            movementByDate.put(date, new StockMovementDay(
                    date,
                    resultSet.getLong("entries"),
                    resultSet.getLong("exits")));
        }, Date.valueOf(startDate), Date.valueOf(endDate));

        boolean productCreationFallback = movementByDate.values().stream()
                .allMatch(movement -> movement.entries() == 0 && movement.exits() == 0);
        if (productCreationFallback) {
            movementByDate.clear();
            jdbcTemplate.query("""
                    SELECT CAST(created_at AS DATE) AS movement_day,
                           COUNT(*) AS products_added
                    FROM public.products
                    WHERE created_at >= ?
                      AND created_at < CAST(? AS DATE) + INTERVAL '1 day'
                    GROUP BY CAST(created_at AS DATE)
                    ORDER BY movement_day
                    """, resultSet -> {
                Date sqlDate = resultSet.getDate("movement_day");
                LocalDate date = sqlDate.toLocalDate();
                movementByDate.put(date, new StockMovementDay(
                        date,
                        resultSet.getLong("products_added"),
                        0));
            }, Date.valueOf(startDate), Date.valueOf(endDate));
        }

        int calendarDays = (int) (endDate.toEpochDay() - startDate.toEpochDay()) + 1;
        List<StockMovementDay> stockMovements = java.util.stream.IntStream.range(0, calendarDays)
                .mapToObj(offset -> {
                    LocalDate date = startDate.plusDays(offset);
                    return movementByDate.getOrDefault(date, new StockMovementDay(date, 0, 0));
                })
                .toList();

        return new DashboardData(
                productCount,
                categoryCount,
                lowStockCount,
                outOfStockCount,
                inStockCount,
                growthPercent,
                stockMovements,
                productCreationFallback);
    }

    private long count(String sql) {
        Long result = jdbcTemplate.queryForObject(sql, Long.class);
        return result == null ? 0 : result;
    }
}
