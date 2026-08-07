package com.codexo.repository;

import com.codexo.entity.CourseAttempt;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CourseAttemptRepository extends JpaRepository<CourseAttempt, Long> {
    List<CourseAttempt> findAllByOrderByAttemptedAtDesc();
    List<CourseAttempt> findByCourseIdOrderByAttemptedAtDesc(Long courseId);
    List<CourseAttempt> findByUserIdOrderByAttemptedAtDesc(Long userId);
}
