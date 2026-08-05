package com.codexo.controller;

import com.codexo.entity.Course;
import com.codexo.service.CourseService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
@CrossOrigin(origins = "*")
public class CourseController {

    private final CourseService courseService;

    public CourseController(CourseService courseService) {
        this.courseService = courseService;
    }

    @GetMapping
    public ResponseEntity<List<Course>> getAllActiveCourses() {
        return ResponseEntity.ok(courseService.getActiveCourses());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Course> getCourseById(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    // Admin only - mapping raw entities for brevity in creation
    @PostMapping
    public ResponseEntity<Course> createCourse(@RequestBody Course course) {
        return ResponseEntity.ok(courseService.createCourse(course));
    }

    // Takes a map of { questionId: selectedOptionIndex }
    @PostMapping("/{id}/submit")
    public ResponseEntity<Map<String, Object>> submitQuiz(
            @PathVariable Long id, 
            @RequestBody Map<Long, Integer> userAnswers,
            Authentication authentication) {
        
        boolean passed = courseService.evaluateQuiz(id, authentication.getName(), userAnswers);
        
        return ResponseEntity.ok(Map.of(
                "passed", passed,
                "message", passed ? "Congratulations! You passed the course." : "You did not meet the 70% passing threshold. Try again!"
        ));
    }
}