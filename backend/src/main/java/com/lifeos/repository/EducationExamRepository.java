package com.lifeos.repository;

import com.lifeos.model.EducationExam;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface EducationExamRepository extends JpaRepository<EducationExam, String> {
    List<EducationExam> findByUserIdOrderByExamDateAsc(String userId);
    List<EducationExam> findByUserIdAndExamDateGreaterThanEqualOrderByExamDateAsc(String userId, LocalDate date);
}
