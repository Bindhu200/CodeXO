package com.codexo.service;

import com.codexo.entity.Course;
import java.util.List;
import java.util.Map;

public interface CourseService {
    List<Course> getActiveCourses();
    Course getCourseById(Long id);
    Course createCourse(Course course);
    Course updateCourse(Long id, Course updatedCourse); // <-- ADDED
    void deleteCourse(Long id);                         // <-- ADDED
    boolean evaluateQuiz(Long courseId, String username, Map<Long, Integer> userAnswers);
}
