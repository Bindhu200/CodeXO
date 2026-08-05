package com.codexo.service;

import com.codexo.entity.Course;
import java.util.List;
import java.util.Map;

public interface CourseService {
    List<Course> getActiveCourses();
    Course getCourseById(Long id);
    Course createCourse(Course course);
    boolean evaluateQuiz(Long courseId, String username, Map<Long, Integer> userAnswers);
}