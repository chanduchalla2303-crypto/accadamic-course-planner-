package com.example.courseplanner.service;

import com.example.courseplanner.model.Course;
import com.example.courseplanner.repository.CourseRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CourseService {
    private final CourseRepository repo;

    public CourseService(CourseRepository repo) {
        this.repo = repo;
    }

    public List<Course> all() {
        return repo.findAll();
    }

    public List<Course> search(String query) {
        if (query == null || query.isBlank()) {
            return all();
        }

        return repo.findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrCategoryContainingIgnoreCase(
                query,
                query,
                query
        );
    }

    public Course save(Course course) {
        return repo.save(course);
    }

    public Course update(Long id, Course course) {
        return repo.findById(id).map(existing -> {
            existing.setCode(course.getCode());
            existing.setTitle(course.getTitle());
            existing.setDescription(course.getDescription());
            existing.setCredits(course.getCredits());
            existing.setLevel(course.getLevel());
            existing.setCategory(course.getCategory());
            return repo.save(existing);
        }).orElseGet(() -> {
            course.setId(id);
            return repo.save(course);
        });
    }

    public void delete(Long id) {
        repo.deleteById(id);
    }
}
