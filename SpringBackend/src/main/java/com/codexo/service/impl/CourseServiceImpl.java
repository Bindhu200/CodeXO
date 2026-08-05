package com.codexo.service.impl;

import com.codexo.entity.Course;
import com.codexo.entity.CourseQuestion;
import com.codexo.entity.User;
import com.codexo.exception.ResourceNotFoundException;
import com.codexo.repository.CourseRepository;
import com.codexo.repository.UserRepository;
import com.codexo.service.CertificateService;
import com.codexo.service.CourseService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final UserRepository userRepository;
    private final CertificateService certificateService; // Injected the Certificate Service

    public CourseServiceImpl(CourseRepository courseRepository, UserRepository userRepository, CertificateService certificateService) {
        this.courseRepository = courseRepository;
        this.userRepository = userRepository;
        this.certificateService = certificateService;
    }

    @Override
    public List<Course> getActiveCourses() {
        return courseRepository.findByIsActiveTrue();
    }

    @Override
    public Course getCourseById(Long id) {
        return courseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Course not found"));
    }

    @Override
    @Transactional
    public Course createCourse(Course course) {
        if (course.getQuestions() != null) {
            for (CourseQuestion q : course.getQuestions()) {
                q.setCourse(course); 
            }
        }
        return courseRepository.save(course);
    }

    @Override
    @Transactional
    public boolean evaluateQuiz(Long courseId, String username, Map<Long, Integer> userAnswers) {
        Course course = getCourseById(courseId);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        if (course.getQuestions().isEmpty()) return false;

        int correctCount = 0;
        int totalQuestions = course.getQuestions().size();

        for (CourseQuestion question : course.getQuestions()) {
            Integer submittedAnswerIndex = userAnswers.get(question.getId());
            if (submittedAnswerIndex != null && submittedAnswerIndex.equals(question.getCorrectOptionIndex())) {
                correctCount++;
            }
        }

        double scorePercentage = ((double) correctCount / totalQuestions) * 100;
        boolean passed = scorePercentage >= 70.0;

        if (passed) {
            try {
                // Auto-issue the certificate if they pass
                certificateService.issueCourseCertificate(user.getId(), course.getTitle());
            } catch (IllegalStateException e) {
                // User already has this certificate from a previous attempt.
                // We swallow this exception so the API still returns 'passed: true' gracefully.
            }
        }

        return passed;
    }
}