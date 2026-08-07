package com.codexo.controller;

import com.codexo.dto.CourseAttemptDto;
import com.codexo.entity.Course;
import com.codexo.service.CourseService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/courses")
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

    @GetMapping("/admin/attempts")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')")
    public ResponseEntity<List<CourseAttemptDto>> getAllCourseAttempts() {
        return ResponseEntity.ok(courseService.getAllCourseAttempts());
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')") 
    public ResponseEntity<Course> createCourse(@RequestBody Course course) {
        return ResponseEntity.ok(courseService.createCourse(course));
    }

    @PostMapping("/{id}/submit")
    public ResponseEntity<Map<String, Object>> submitQuiz(
            @PathVariable Long id, 
            @RequestBody(required = false) Map<String, Object> rawAnswers,
            Authentication authentication) {
        
        Map<Long, Integer> userAnswers = new HashMap<>();
        if (rawAnswers != null) {
            for (Map.Entry<String, Object> entry : rawAnswers.entrySet()) {
                try {
                    Long questionId = Long.parseLong(entry.getKey());
                    Integer selectedOption = Integer.parseInt(entry.getValue().toString());
                    userAnswers.put(questionId, selectedOption);
                } catch (Exception ignored) {}
            }
        }

        Map<String, Object> evalResult = courseService.evaluateQuizDetails(id, authentication.getName(), userAnswers);
        return ResponseEntity.ok(evalResult);
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')")
    public ResponseEntity<Course> updateCourse(@PathVariable Long id, @RequestBody Course course) {
        return ResponseEntity.ok(courseService.updateCourse(id, course));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ADMIN')")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }
}
