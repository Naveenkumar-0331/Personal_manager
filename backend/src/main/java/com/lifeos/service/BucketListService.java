package com.lifeos.service;

import com.lifeos.dto.BucketListItemRequest;
import com.lifeos.dto.BucketListItemResponse;
import com.lifeos.exception.ResourceNotFoundException;
import com.lifeos.model.BucketListItem;
import com.lifeos.model.BucketListStatus;
import com.lifeos.model.Category;
import com.lifeos.model.Priority;
import com.lifeos.repository.BucketListItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class BucketListService {

    private final BucketListItemRepository bucketRepository;

    public BucketListService(BucketListItemRepository bucketRepository) {
        this.bucketRepository = bucketRepository;
    }

    @Transactional
    public BucketListItemResponse createItem(String userId, BucketListItemRequest request) {
        BucketListItem item = new BucketListItem();
        item.setId(UUID.randomUUID().toString());
        item.setUserId(userId);
        item.setName(request.getName());
        item.setDescription(request.getDescription());
        item.setCategory(request.getCategory() != null ? request.getCategory() : Category.PERSONAL);
        item.setImageUrl(request.getImageUrl());
        item.setEstimatedPrice(request.getEstimatedPrice() != null ? request.getEstimatedPrice() : BigDecimal.ZERO);
        item.setCurrency(request.getCurrency() != null ? request.getCurrency() : "INR");
        item.setProductUrl(request.getProductUrl());
        item.setPriority(request.getPriority() != null ? request.getPriority() : Priority.MEDIUM);
        item.setDateAdded(LocalDate.now());
        item.setTargetPurchaseDate(request.getTargetPurchaseDate());
        item.setStatus(request.getStatus() != null ? request.getStatus() : BucketListStatus.WANT);
        item.setLinkedGoalId(request.getLinkedGoalId());
        item.setLinkedRewardTargetId(request.getLinkedRewardTargetId());
        item.setNotes(request.getNotes());

        BucketListItem saved = bucketRepository.save(item);
        return mapToResponse(saved);
    }

    @Transactional(readOnly = true)
    public List<BucketListItemResponse> getItems(String userId, BucketListStatus status) {
        List<BucketListItem> items = (status != null) ?
                bucketRepository.findByUserIdAndStatus(userId, status) :
                bucketRepository.findByUserIdOrderByDateAddedDesc(userId);

        return items.stream().map(this::mapToResponse).collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public BucketListItemResponse getItemById(String userId, String itemId) {
        BucketListItem item = bucketRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Bucket list item not found"));
        return mapToResponse(item);
    }

    @Transactional
    public BucketListItemResponse updateItem(String userId, String itemId, BucketListItemRequest request) {
        BucketListItem item = bucketRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Bucket list item not found"));

        item.setName(request.getName());
        item.setDescription(request.getDescription());
        if (request.getCategory() != null) item.setCategory(request.getCategory());
        item.setImageUrl(request.getImageUrl());
        if (request.getEstimatedPrice() != null) item.setEstimatedPrice(request.getEstimatedPrice());
        if (request.getCurrency() != null) item.setCurrency(request.getCurrency());
        item.setProductUrl(request.getProductUrl());
        if (request.getPriority() != null) item.setPriority(request.getPriority());
        item.setTargetPurchaseDate(request.getTargetPurchaseDate());
        if (request.getStatus() != null) item.setStatus(request.getStatus());
        item.setLinkedGoalId(request.getLinkedGoalId());
        item.setLinkedRewardTargetId(request.getLinkedRewardTargetId());
        item.setNotes(request.getNotes());

        BucketListItem saved = bucketRepository.save(item);
        return mapToResponse(saved);
    }

    @Transactional
    public BucketListItemResponse markAsPurchased(String userId, String itemId) {
        BucketListItem item = bucketRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Bucket list item not found"));

        item.setStatus(BucketListStatus.PURCHASED);
        BucketListItem saved = bucketRepository.save(item);
        return mapToResponse(saved);
    }

    @Transactional
    public void deleteItem(String userId, String itemId) {
        BucketListItem item = bucketRepository.findByIdAndUserId(itemId, userId)
                .orElseThrow(() -> new ResourceNotFoundException("Bucket list item not found"));
        bucketRepository.delete(item);
    }

    @Transactional(readOnly = true)
    public BigDecimal getEstimatedTotalPendingCost(String userId) {
        return bucketRepository.sumEstimatedPendingCost(userId);
    }

    public BucketListItemResponse mapToResponse(BucketListItem item) {
        BucketListItemResponse res = new BucketListItemResponse();
        res.setId(item.getId());
        res.setUserId(item.getUserId());
        res.setName(item.getName());
        res.setDescription(item.getDescription());
        res.setCategory(item.getCategory());
        res.setImageUrl(item.getImageUrl());
        res.setEstimatedPrice(item.getEstimatedPrice());
        res.setCurrency(item.getCurrency());
        res.setProductUrl(item.getProductUrl());
        res.setPriority(item.getPriority());
        res.setDateAdded(item.getDateAdded());
        res.setTargetPurchaseDate(item.getTargetPurchaseDate());
        res.setStatus(item.getStatus());
        res.setLinkedGoalId(item.getLinkedGoalId());
        res.setLinkedRewardTargetId(item.getLinkedRewardTargetId());
        res.setNotes(item.getNotes());
        res.setCreatedAt(item.getCreatedAt());
        res.setUpdatedAt(item.getUpdatedAt());
        return res;
    }
}
