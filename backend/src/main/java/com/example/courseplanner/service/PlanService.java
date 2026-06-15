package com.example.courseplanner.service;

import com.example.courseplanner.dto.PlanRequest;
import com.example.courseplanner.dto.ValidationResult;
import com.example.courseplanner.model.Course;
import com.example.courseplanner.model.Enrollment;
import com.example.courseplanner.model.Prerequisite;
import com.example.courseplanner.model.Student;
import com.example.courseplanner.repository.CourseRepository;
import com.example.courseplanner.repository.EnrollmentRepository;
import com.example.courseplanner.repository.PrerequisiteRepository;
import com.example.courseplanner.repository.StudentRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;

@Service
public class PlanService {
    private static final int MAX_RECOMMENDED_CREDITS = 22;

    private final StudentRepository students;
    private final CourseRepository courses;
    private final EnrollmentRepository enrollments;
    private final PrerequisiteRepository prerequisites;

    public PlanService(
            StudentRepository students,
            CourseRepository courses,
            EnrollmentRepository enrollments,
            PrerequisiteRepository prerequisites
    ) {
        this.students = students;
        this.courses = courses;
        this.enrollments = enrollments;
        this.prerequisites = prerequisites;
    }

    public Enrollment addCourse(PlanRequest request) {
        if (request.getStudentId() == null || request.getCourseId() == null) {
            throw new IllegalArgumentException("Student and course are required");
        }

        if (request.getSemester() == null || request.getSemester() < 1) {
            throw new IllegalArgumentException("Semester must be a positive number");
        }

        Student student = students.findById(request.getStudentId())
                .orElseThrow(() -> new IllegalArgumentException("Student not found"));
        Course course = courses.findById(request.getCourseId())
                .orElseThrow(() -> new IllegalArgumentException("Course not found"));

        if (enrollments.existsByStudentIdAndCourseId(student.getId(), course.getId())) {
            throw new IllegalArgumentException("Course already planned");
        }

        Enrollment enrollment = new Enrollment();
        enrollment.setStudent(student);
        enrollment.setCourse(course);
        enrollment.setSemester(request.getSemester());
        enrollment.setStatus("PLANNED");
        return enrollments.save(enrollment);
    }

    public List<Enrollment> plan(Long studentId) {
        return enrollments.findByStudentId(studentId);
    }

    public ValidationResult validate(Long studentId) {
        List<Enrollment> plan = enrollments.findByStudentId(studentId);
        List<String> messages = new ArrayList<>();
        Map<Integer, Integer> creditsBySemester = new TreeMap<>();
        Set<Long> selectedCourseIds = plan.stream()
                .map(enrollment -> enrollment.getCourse().getId())
                .collect(Collectors.toSet());
        boolean valid = true;

        for (Enrollment enrollment : plan) {
            creditsBySemester.merge(
                    enrollment.getSemester(),
                    enrollment.getCourse().getCredits(),
                    Integer::sum
            );

            for (Prerequisite prerequisite : prerequisites.findByCourseId(enrollment.getCourse().getId())) {
                if (!selectedCourseIds.contains(prerequisite.getPrerequisiteCourse().getId())) {
                    valid = false;
                    messages.add(enrollment.getCourse().getCode()
                            + " needs prerequisite "
                            + prerequisite.getPrerequisiteCourse().getCode());
                }
            }
        }

        for (Map.Entry<Integer, Integer> entry : creditsBySemester.entrySet()) {
            if (entry.getValue() > MAX_RECOMMENDED_CREDITS) {
                valid = false;
                messages.add("Semester " + entry.getKey()
                        + " has " + entry.getValue()
                        + " credits. Recommended max is "
                        + MAX_RECOMMENDED_CREDITS + ".");
            }
        }

        if (messages.isEmpty()) {
            messages.add("Academic plan is valid. Prerequisites and credit load look good.");
        }

        return new ValidationResult(valid, messages);
    }

    public Map<String, Object> summary(Long studentId) {
        List<Enrollment> plan = plan(studentId);
        Map<String, Object> response = new LinkedHashMap<>();
        response.put("totalCourses", plan.size());
        response.put("totalCredits", plan.stream().mapToInt(enrollment -> enrollment.getCourse().getCredits()).sum());
        response.put("bySemester", plan.stream().collect(
                Collectors.groupingBy(Enrollment::getSemester, TreeMap::new, Collectors.toList())
        ));
        response.put("validation", validate(studentId));
        return response;
    }
}
