package com.lifeos.finance.service;

import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.finance.dto.CreateAccountRequest;
import com.lifeos.finance.dto.FinancialAccountDto;
import com.lifeos.finance.model.FinancialAccount;
import com.lifeos.finance.model.enums.AccountStatus;
import com.lifeos.finance.repository.FinancialAccountRepository;
import com.lifeos.model.User;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class FinancialAccountService {

    private final FinancialAccountRepository accountRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<FinancialAccountDto> getUserAccounts(String userId) {
        return accountRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public FinancialAccountDto getAccountById(String userId, String accountId) {
        FinancialAccount account = accountRepository.findByIdAndUserId(accountId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Financial Account", accountId));
        return mapToDto(account);
    }

    @Transactional
    public FinancialAccountDto createAccount(String userId, CreateAccountRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        String masked = null;
        if (request.getAccountNumber() != null && request.getAccountNumber().length() >= 4) {
            String lastFour = request.getAccountNumber().substring(request.getAccountNumber().length() - 4);
            masked = "****" + lastFour;
        }

        FinancialAccount account = FinancialAccount.builder()
                .user(user)
                .name(request.getName())
                .institution(request.getInstitution())
                .accountType(request.getAccountType())
                .currency(request.getCurrency() != null ? request.getCurrency() : "INR")
                .openingBalance(request.getOpeningBalance())
                .currentBalance(request.getOpeningBalance())
                .maskedAccountNumber(masked)
                .accountStatus(AccountStatus.ACTIVE)
                .balanceSource(request.getBalanceSource())
                .notes(request.getNotes())
                .build();

        FinancialAccount saved = accountRepository.save(account);
        return mapToDto(saved);
    }

    @Transactional
    public FinancialAccountDto archiveAccount(String userId, String accountId) {
        FinancialAccount account = accountRepository.findByIdAndUserId(accountId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Financial Account", accountId));
        account.setAccountStatus(AccountStatus.ARCHIVED);
        return mapToDto(accountRepository.save(account));
    }

    public FinancialAccountDto mapToDto(FinancialAccount account) {
        return FinancialAccountDto.builder()
                .id(account.getId())
                .name(account.getName())
                .institution(account.getInstitution())
                .accountType(account.getAccountType())
                .currency(account.getCurrency())
                .openingBalance(account.getOpeningBalance())
                .currentBalance(account.getCurrentBalance())
                .maskedAccountNumber(account.getMaskedAccountNumber())
                .accountStatus(account.getAccountStatus())
                .balanceSource(account.getBalanceSource())
                .notes(account.getNotes())
                .createdAt(account.getCreatedAt())
                .updatedAt(account.getUpdatedAt())
                .lastSyncedAt(account.getLastSyncedAt())
                .build();
    }
}
