package com.neurogine.inventory.product;

import com.neurogine.inventory.product.ProductDtos.ProductRequest;
import com.neurogine.inventory.product.ProductDtos.ProductResponse;
import com.neurogine.inventory.user.AppUser;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

@Service
public class ProductService {
    private final ProductRepository productRepository;

    public ProductService(ProductRepository productRepository) {
        this.productRepository = productRepository;
    }

    @Transactional(readOnly = true)
    public Page<ProductResponse> findProducts(AppUser owner, String search, String category, Pageable pageable) {
        Page<Product> products;
        if (StringUtils.hasText(search)) {
            String keyword = search.trim();
            products = productRepository.findByOwnerAndNameContainingIgnoreCaseOrOwnerAndSkuContainingIgnoreCase(
                    owner,
                    keyword,
                    owner,
                    keyword,
                    pageable
            );
        } else if (StringUtils.hasText(category)) {
            products = productRepository.findByOwnerAndCategoryIgnoreCase(owner, category.trim(), pageable);
        } else {
            products = productRepository.findByOwner(owner, pageable);
        }
        return products.map(this::toResponse);
    }

    @Transactional
    public ProductResponse create(AppUser owner, ProductRequest request) {
        String sku = request.sku().trim().toUpperCase();
        if (productRepository.existsByOwnerAndSkuIgnoreCase(owner, sku)) {
            throw new IllegalArgumentException("SKU already exists.");
        }

        Product product = new Product();
        product.setOwner(owner);
        apply(product, request, sku);
        return toResponse(productRepository.save(product));
    }

    @Transactional(readOnly = true)
    public ProductResponse findOne(AppUser owner, Long id) {
        return toResponse(getOwnedProduct(owner, id));
    }

    @Transactional
    public ProductResponse update(AppUser owner, Long id, ProductRequest request) {
        Product product = getOwnedProduct(owner, id);
        String sku = request.sku().trim().toUpperCase();
        if (productRepository.existsByOwnerAndSkuIgnoreCaseAndIdNot(owner, sku, id)) {
            throw new IllegalArgumentException("SKU already exists.");
        }

        apply(product, request, sku);
        return toResponse(productRepository.save(product));
    }

    @Transactional
    public void delete(AppUser owner, Long id) {
        Product product = getOwnedProduct(owner, id);
        productRepository.delete(product);
    }

    private Product getOwnedProduct(AppUser owner, Long id) {
        return productRepository.findByIdAndOwner(id, owner)
                .orElseThrow(() -> new EntityNotFoundException("Product not found."));
    }

    private void apply(Product product, ProductRequest request, String sku) {
        product.setSku(sku);
        product.setName(request.name().trim());
        product.setCategory(request.category().trim());
        product.setPrice(request.price());
        product.setQuantity(request.quantity());
        product.setImageUrl(StringUtils.hasText(request.imageUrl()) ? request.imageUrl().trim() : null);
        product.setDescription(StringUtils.hasText(request.description()) ? request.description().trim() : null);
    }

    private ProductResponse toResponse(Product product) {
        return new ProductResponse(
                product.getId(),
                product.getSku(),
                product.getName(),
                product.getCategory(),
                product.getPrice(),
                product.getQuantity(),
                product.getImageUrl(),
                product.getDescription(),
                product.getCreatedAt(),
                product.getUpdatedAt()
        );
    }
}
