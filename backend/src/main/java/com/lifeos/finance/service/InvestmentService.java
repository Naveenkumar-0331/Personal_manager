package com.lifeos.finance.service;

import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.finance.dto.CreateHoldingRequest;
import com.lifeos.finance.dto.InvestmentHoldingDto;
import com.lifeos.finance.model.FinancialAccount;
import com.lifeos.finance.model.InvestmentHolding;
import com.lifeos.finance.repository.FinancialAccountRepository;
import com.lifeos.finance.repository.InvestmentHoldingRepository;
import com.lifeos.model.User;
import com.lifeos.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InvestmentService {

    private final InvestmentHoldingRepository holdingRepository;
    private final FinancialAccountRepository accountRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<InvestmentHoldingDto> getUserHoldings(String userId) {
        return holdingRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToDto)
                .collect(Collectors.toList());
    }

    @Transactional
    public InvestmentHoldingDto createHolding(String userId, CreateHoldingRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));

        FinancialAccount account = accountRepository.findByIdAndUserId(request.getAccountId(), userId)
                .orElseThrow(() -> new ResourceNotFoundException("Financial Account", request.getAccountId()));

        BigDecimal totalInvested = request.getQuantity().multiply(request.getAverageBuyPrice());
        BigDecimal currentPrice = request.getCurrentPrice() != null ? request.getCurrentPrice() : request.getAverageBuyPrice();
        LocalDate purchaseDate = request.getPurchaseDate() != null ? request.getPurchaseDate() : LocalDate.now();

        InvestmentHolding holding = InvestmentHolding.builder()
                .user(user)
                .account(account)
                .assetName(request.getAssetName())
                .tickerSymbol(request.getTickerSymbol())
                .assetClass(request.getAssetClass())
                .quantity(request.getQuantity())
                .purchaseDate(purchaseDate)
                .averageBuyPrice(request.getAverageBuyPrice())
                .totalInvested(totalInvested)
                .currentPrice(currentPrice)
                .valuationDate(LocalDateTime.now())
                .priceSource("MANUAL")
                .notes(request.getNotes())
                .build();

        InvestmentHolding saved = holdingRepository.save(holding);
        return mapToDto(saved);
    }

    @Transactional
    public void deleteHolding(String userId, String holdingId) {
        InvestmentHolding holding = holdingRepository.findById(holdingId)
                .filter(h -> h.getUser().getId().equals(userId))
                .orElseThrow(() -> new ResourceNotFoundException("Holding", holdingId));
        holdingRepository.delete(holding);
    }

    public InvestmentHoldingDto mapToDto(InvestmentHolding holding) {
        BigDecimal marketValue = holding.getQuantity().multiply(holding.getCurrentPrice());
        BigDecimal gainLoss = marketValue.subtract(holding.getTotalInvested());
        BigDecimal pct = BigDecimal.ZERO;

        if (holding.getTotalInvested().compareTo(BigDecimal.ZERO) > 0) {
            pct = gainLoss.multiply(new BigDecimal("100"))
                    .divide(holding.getTotalInvested(), 2, RoundingMode.HALF_UP);
        }

        return InvestmentHoldingDto.builder()
                .id(holding.getId())
                .accountId(holding.getAccount().getId())
                .accountName(holding.getAccount().getName())
                .assetName(holding.getAssetName())
                .tickerSymbol(holding.getTickerSymbol())
                .assetClass(holding.getAssetClass())
                .quantity(holding.getQuantity())
                .purchaseDate(holding.getPurchaseDate())
                .averageBuyPrice(holding.getAverageBuyPrice())
                .totalInvested(holding.getTotalInvested())
                .currentPrice(holding.getCurrentPrice())
                .currentMarketValue(marketValue)
                .unrealizedGainLoss(gainLoss)
                .gainLossPercentage(pct)
                .valuationDate(holding.getValuationDate())
                .priceSource(holding.getPriceSource())
                .notes(holding.getNotes())
                .build();
    }
}
