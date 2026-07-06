package com.neurogine.inventory.product;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.Instant;

public final class ProductDtos {
    private ProductDtos() {
    }

    public record ProductRequest(
            @NotBlank String sku,
            @NotBlank String name,
            @NotBlank String category,
            @NotNull @DecimalMin("0.00") BigDecimal price,
            @NotNull @Min(0) Integer quantity,
            String imageUrl,
            String description
    ) {
    }

    public record ProductResponse(
            Long id,
            String sku,
            String name,
            String category,
            BigDecimal price,
            Integer quantity,
            String imageUrl,
            String description,
            Instant createdAt,
            Instant updatedAt
    ) {
    }
}
