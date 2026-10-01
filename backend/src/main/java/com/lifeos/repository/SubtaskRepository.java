package com.lifeos.repository;

import com.lifeos.model.Subtask;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SubtaskRepository extends JpaRepository<Subtask, String> {
}
