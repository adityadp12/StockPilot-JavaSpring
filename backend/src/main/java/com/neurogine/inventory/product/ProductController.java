package com.neurogine.inventory.product;

import com.neurogine.inventory.product.ProductDtos.ProductRequest;
import com.neurogine.inventory.product.ProductDtos.ProductResponse;
import com.neurogine.inventory.user.AppUser;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/products")
public class ProductController {
    private final ProductService productService;

    public ProductController(ProductService productService) {
        this.productService = productService;
    }

    @GetMapping
    public Page<ProductResponse> all(
            @AuthenticationPrincipal AppUser owner,
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @PageableDefault(size = 12, sort = "updatedAt") Pageable pageable
    ) {
        return productService.findProducts(owner, search, category, pageable);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductResponse create(@AuthenticationPrincipal AppUser owner, @Valid @RequestBody ProductRequest request) {
        return productService.create(owner, request);
    }

    @GetMapping("/{id}")
    public ProductResponse one(@AuthenticationPrincipal AppUser owner, @PathVariable Long id) {
        return productService.findOne(owner, id);
    }

    @PutMapping("/{id}")
    public ProductResponse update(
            @AuthenticationPrincipal AppUser owner,
            @PathVariable Long id,
            @Valid @RequestBody ProductRequest request
    ) {
        return productService.update(owner, id, request);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@AuthenticationPrincipal AppUser owner, @PathVariable Long id) {
        productService.delete(owner, id);
    }
}
