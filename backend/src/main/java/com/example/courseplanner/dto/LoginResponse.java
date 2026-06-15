package com.example.courseplanner.dto;

import com.example.courseplanner.model.Student;

public class LoginResponse {
 private String message;
 private String token;
 private Student student;
 private String role;

 public LoginResponse(String message, String token, Student student){
  this.message=message;
  this.token=token;
  this.student=student;
  this.role=student != null ? student.getRole() : null;
 }

 public String getMessage(){return message;}
 public String getToken(){return token;}
 public Student getStudent(){return student;}
 public String getRole(){return role;}
}
