package com.codexo.service;

import com.codexo.dto.CourseAttemptDto;
import com.codexo.entity.Course;
import java.util.List;
import java.util.Map;

public interface CourseService {
    List<Course> getActiveCourses();
    Course getCourseById(Long id);
    Course createCourse(Course course);
    Course updateCourse(Long id, Course updatedCourse);
    void deleteCourse(Long id);
    boolean evaluateQuiz(Long courseId, String username, Map<Long, Integer> userAnswers);
    Map<String, Object> evaluateQuizDetails(Long courseId, String username, Map<Long, Integer> userAnswers);
    List<CourseAttemptDto> getAllCourseAttempts();
}
