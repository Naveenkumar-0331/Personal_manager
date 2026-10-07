package com.lifeos.finance.dto;

import com.lifeos.finance.model.enums.FinancialTransactionType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class FinancialCategoryDto {
    private String id;
    private String name;
    private String parentId;
    private FinancialTransactionType type;
    private String icon;
    private String color;
    private boolean isSystem;
}
