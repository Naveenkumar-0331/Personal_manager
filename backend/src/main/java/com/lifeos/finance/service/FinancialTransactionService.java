package com.lifeos.finance.service;

import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.finance.dto.CreateTransactionRequest;
import com.lifeos.finance.dto.FinancialTransactionDto;
import com.lifeos.finance.model.FinancialAccount;
import com.lifeos.finance.model.FinancialCategory;
import com.lifeos.finance.model.FinancialTransaction;
import com.lifeos.finance.model.enums.FinancialTransactionType;
import com.lifeos.finance.model.enums.ImportSource;
import com.lifeos.finance.model.enums.ReconciliationStatus;
import com.lifeos.finance.repository.FinancialAccountRepository;
import com.lifeos.finance.repository.FinancialCategoryRepository;
import com.lifeos.finance.repository.FinancialTransactionRepository;
import com.lifeos.model.User;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FinancialTransactionService {

    private final FinancialTransactionRepository transactionRepository;
    private final FinancialAccountRepository accountRepository;
    private final FinancialCategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<FinancialTransactionDto> getUserTransactions(String userId) {
        return transactionRepository.findByUserIdOrderByTransactionDateDesc(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public FinancialTransactionDto createTransaction(String userId, CreateTransactionRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        FinancialAccount sourceAccount = null;
        if (request.getSourceAccountId() != null) {
            sourceAccount = accountRepository.findByIdAndUserId(request.getSourceAccountId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Source Account", request.getSourceAccountId()));
        }

        FinancialAccount destAccount = null;
        if (request.getDestinationAccountId() != null) {
            destAccount = accountRepository.findByIdAndUserId(request.getDestinationAccountId(), userId)
                    .orElseThrow(() -> new ResourceNotFoundException("Destination Account", request.getDestinationAccountId()));
        }

        FinancialCategory category = null;
        if (request.getCategoryId() != null) {
            category = categoryRepository.findById(request.getCategoryId()).orElse(null);
        }

        LocalDateTime txDate = request.getTransactionDate() != null ? request.getTransactionDate() : LocalDateTime.now();

        FinancialTransaction tx = FinancialTransaction.builder()
                .user(user)
                .transactionDate(txDate)
                .description(request.getDescription())
                .amount(request.getAmount())
                .currency(request.getCurrency() != null ? request.getCurrency() : "INR")
                .transactionType(request.getTransactionType())
                .category(category)
                .subcategory(request.getSubcategory())
                .paymentMethod(request.getPaymentMethod())
                .sourceAccount(sourceAccount)
                .destinationAccount(destAccount)
                .providerAppName(request.getProviderAppName())
                .notes(request.getNotes())
                .tags(request.getTags())
                .importSource(ImportSource.MANUAL)
                .externalReferenceId(request.getExternalReferenceId())
                .reconciliationStatus(ReconciliationStatus.UNRECONCILED)
                .build();

        FinancialTransaction saved = transactionRepository.save(tx);

        // Adjust account balances precisely with BigDecimal math
        updateAccountBalancesForNewTransaction(saved);

        return mapToDto(saved);
    }

    @Transactional
    public void deleteTransaction(String userId, String transactionId) {
        FinancialTransaction tx = transactionRepository.findByIdAndUserId(transactionId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Transaction", transactionId));
        applyToBalances(tx, tx.getAmount().negate());
        transactionRepository.delete(tx);
    }

    private void updateAccountBalancesForNewTransaction(FinancialTransaction tx) {
        applyToBalances(tx, tx.getAmount());
    }

    private void applyToBalances(FinancialTransaction tx, BigDecimal amt) {

        if (tx.getSourceAccount() != null) {
            FinancialAccount src = tx.getSourceAccount();
            if (tx.getTransactionType() == FinancialTransactionType.EXPENSE || tx.getTransactionType() == FinancialTransactionType.INVESTMENT || tx.getTransactionType() == FinancialTransactionType.FEE) {
                src.setCurrentBalance(src.getCurrentBalance().subtract(amt));
            } else if (tx.getTransactionType() == FinancialTransactionType.INCOME || tx.getTransactionType() == FinancialTransactionType.REFUND) {
                src.setCurrentBalance(src.getCurrentBalance().add(amt));
            } else if (tx.getTransactionType() == FinancialTransactionType.TRANSFER) {
                src.setCurrentBalance(src.getCurrentBalance().subtract(amt));
            }
            accountRepository.save(src);
        }

        if (tx.getDestinationAccount() != null && tx.getTransactionType() == FinancialTransactionType.TRANSFER) {
            FinancialAccount dest = tx.getDestinationAccount();
            dest.setCurrentBalance(dest.getCurrentBalance().add(amt));
            accountRepository.save(dest);
        }
    }

    public FinancialTransactionDto mapToDto(FinancialTransaction tx) {
        return FinancialTransactionDto.builder()
                .id(tx.getId())
                .transactionDate(tx.getTransactionDate())
                .description(tx.getDescription())
                .amount(tx.getAmount())
                .currency(tx.getCurrency())
                .transactionType(tx.getTransactionType())
                .categoryId(tx.getCategory() != null ? tx.getCategory().getId() : null)
                .categoryName(tx.getCategory() != null ? tx.getCategory().getName() : null)
                .subcategory(tx.getSubcategory())
                .paymentMethod(tx.getPaymentMethod())
                .sourceAccountId(tx.getSourceAccount() != null ? tx.getSourceAccount().getId() : null)
                .sourceAccountName(tx.getSourceAccount() != null ? tx.getSourceAccount().getName() : null)
                .destinationAccountId(tx.getDestinationAccount() != null ? tx.getDestinationAccount().getId() : null)
                .destinationAccountName(tx.getDestinationAccount() != null ? tx.getDestinationAccount().getName() : null)
                .providerAppName(tx.getProviderAppName())
                .notes(tx.getNotes())
                .tags(tx.getTags())
                .importSource(tx.getImportSource())
                .externalReferenceId(tx.getExternalReferenceId())
                .reconciliationStatus(tx.getReconciliationStatus())
                .createdAt(tx.getCreatedAt())
                .updatedAt(tx.getUpdatedAt())
                .build();
    }
}
