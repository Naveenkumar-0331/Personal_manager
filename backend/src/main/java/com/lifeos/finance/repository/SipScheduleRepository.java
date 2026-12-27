package com.lifeos.finance.repository;

import com.lifeos.finance.model.SipSchedule;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SipScheduleRepository extends JpaRepository<SipSchedule, String> {
    List<SipSchedule> findByUserIdOrderByNextExecutionDateAsc(String userId);
    Optional<SipSchedule> findByIdAndUserId(String id, String userId);
}
