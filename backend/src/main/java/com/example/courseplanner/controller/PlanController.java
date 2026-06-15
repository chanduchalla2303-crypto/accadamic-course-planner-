package com.example.courseplanner.controller;

import com.example.courseplanner.dto.PlanRequest;
import com.example.courseplanner.dto.ValidationResult;
import com.example.courseplanner.model.Enrollment;
import com.example.courseplanner.service.PlanService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/plan")
public class PlanController {
    private final PlanService service;

    public PlanController(PlanService service) {
        this.service = service;
    }

    @PostMapping("/add")
    public Enrollment add(@RequestBody PlanRequest request) {
        return service.addCourse(request);
    }

    @GetMapping("/{studentId}")
    public List<Enrollment> plan(@PathVariable Long studentId) {
        return service.plan(studentId);
    }

    @GetMapping("/{studentId}/validate")
    public ValidationResult validate(@PathVariable Long studentId) {
        return service.validate(studentId);
    }

    @GetMapping("/{studentId}/summary")
    public Map<String, Object> summary(@PathVariable Long studentId) {
        return service.summary(studentId);
    }
}
