package com.codexo.repository;

import com.codexo.entity.CourseQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CourseQuestionRepository extends JpaRepository<CourseQuestion, Long> {
}