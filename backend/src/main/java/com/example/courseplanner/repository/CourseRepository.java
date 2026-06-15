package com.example.courseplanner.repository;

import com.example.courseplanner.model.Course;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface CourseRepository extends JpaRepository<Course, Long> {
    List<Course> findByTitleContainingIgnoreCaseOrDescriptionContainingIgnoreCaseOrCategoryContainingIgnoreCase(
            String title,
            String description,
            String category
    );

    Optional<Course> findByCode(String code);
}
