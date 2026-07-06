package com.neurogine.inventory.product;

import com.neurogine.inventory.user.AppUser;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductRepository extends JpaRepository<Product, Long> {
    Page<Product> findByOwnerAndCategoryIgnoreCase(AppUser owner, String category, Pageable pageable);

    Page<Product> findByOwnerAndNameContainingIgnoreCaseOrOwnerAndSkuContainingIgnoreCase(
            AppUser ownerForName,
            String name,
            AppUser ownerForSku,
            String sku,
            Pageable pageable
    );

    Page<Product> findByOwner(AppUser owner, Pageable pageable);

    Optional<Product> findByIdAndOwner(Long id, AppUser owner);

    boolean existsByOwnerAndSkuIgnoreCase(AppUser owner, String sku);

    boolean existsByOwnerAndSkuIgnoreCaseAndIdNot(AppUser owner, String sku, Long id);
}
