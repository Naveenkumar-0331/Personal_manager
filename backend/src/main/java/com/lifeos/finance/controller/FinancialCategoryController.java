package com.lifeos.finance.controller;

import com.lifeos.finance.repository.FinancialCategoryRepository;
import com.lifeos.security.UserPrincipal;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/finance/categories")
@RequiredArgsConstructor
public class FinancialCategoryController {

    public record CategoryView(String id, String name, String type) {}

    private final FinancialCategoryRepository categoryRepository;

    @GetMapping
    @Transactional(readOnly = true)
    public List<CategoryView> categories(@AuthenticationPrincipal UserPrincipal user) {
        return categoryRepository.findAllAvailableForUser(user.getId()).stream()
                .map(c -> new CategoryView(c.getId(), c.getName(), c.getType().name()))
                .toList();
    }
}
