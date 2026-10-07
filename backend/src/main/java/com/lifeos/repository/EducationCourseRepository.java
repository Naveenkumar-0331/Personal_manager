package com.lifeos.repository;

import com.lifeos.model.EducationCourse;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface EducationCourseRepository extends JpaRepository<EducationCourse, String> {
    List<EducationCourse> findByUserIdOrderByCreatedAtDesc(String userId);
}
