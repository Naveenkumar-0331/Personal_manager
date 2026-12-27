package com.lifeos.repository;

import com.lifeos.model.EducationSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EducationSubjectRepository extends JpaRepository<EducationSubject, String> {
    List<EducationSubject> findByUserIdOrderByPriorityDesc(String userId);
    Optional<EducationSubject> findByIdAndUserId(String id, String userId);
}
