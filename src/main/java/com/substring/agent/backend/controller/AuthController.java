package com.substring.agent.backend.controller;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.web.bind.annotation.*;

import com.substring.agent.backend.entity.Admin;
import com.substring.agent.backend.repository.AdminRepository;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
public class AuthController {

    private final AdminRepository adminRepository;
    private final BCryptPasswordEncoder passwordEncoder = new BCryptPasswordEncoder();

    public AuthController(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    // POST http://localhost:8081/api/auth/login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials) {
        String email = credentials.get("email");
        String password = credentials.get("password");

        if (email == null || password == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Email and password are required."));
        }

        Optional<Admin> adminOpt = adminRepository.findByEmailIgnoreCase(email.trim());

        if (adminOpt.isEmpty() || !passwordEncoder.matches(password, adminOpt.get().getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Invalid admin email or password."));
        }

        Admin admin = adminOpt.get();
        return ResponseEntity.ok(Map.of(
                "id", admin.getId(),
                "name", admin.getName(),
                "email", admin.getEmail(),
                "role", admin.getRole(),
                "workspace", admin.getWorkspace()));
    }

    // PUT http://localhost:8081/api/auth/profile/{id}
    @PutMapping("/profile/{id}")
    public ResponseEntity<?> updateProfile(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Admin not found."));
        }

        Admin admin = adminOpt.get();
        if (payload.get("name") != null)
            admin.setName(payload.get("name").trim());
        if (payload.get("email") != null)
            admin.setEmail(payload.get("email").trim());
        if (payload.get("workspace") != null)
            admin.setWorkspace(payload.get("workspace").trim());

        Admin saved = adminRepository.save(admin);
        return ResponseEntity.ok(Map.of(
                "id", saved.getId(),
                "name", saved.getName(),
                "email", saved.getEmail(),
                "role", saved.getRole(),
                "workspace", saved.getWorkspace()));
    }

    // PUT http://localhost:8081/api/auth/change-password/{id}
    @PutMapping("/change-password/{id}")
    public ResponseEntity<?> changePassword(@PathVariable Long id, @RequestBody Map<String, String> payload) {
        String currentPassword = payload.get("currentPassword");
        String newPassword = payload.get("newPassword");

        if (currentPassword == null || newPassword == null || newPassword.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "New password must be at least 6 characters long."));
        }

        Optional<Admin> adminOpt = adminRepository.findById(id);
        if (adminOpt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("message", "Admin not found."));
        }

        Admin admin = adminOpt.get();
        if (!passwordEncoder.matches(currentPassword, admin.getPassword())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("message", "Current password is incorrect."));
        }

        admin.setPassword(passwordEncoder.encode(newPassword));
        adminRepository.save(admin);

        return ResponseEntity.ok(Map.of("message", "Password updated successfully!"));
    }

    // POST http://localhost:8081/api/auth/register
    @PostMapping("/register")
    public ResponseEntity<?> register(@RequestBody Map<String, String> payload) {
        String name = payload.get("name");
        String email = payload.get("email");
        String password = payload.get("password");
        String workspace = payload.get("workspace");

        if (name == null || name.isBlank() || email == null || email.isBlank() || password == null) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Name, email, and password are required."));
        }

        if (password.length() < 6) {
            return ResponseEntity.badRequest()
                    .body(Map.of("message", "Password must be at least 6 characters long."));
        }

        if (adminRepository.findByEmailIgnoreCase(email.trim()).isPresent()) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("message", "An admin account with this email already exists."));
        }

        Admin admin = new Admin(
                name.trim(),
                email.trim().toLowerCase(),
                passwordEncoder.encode(password),
                "Admin",
                (workspace == null || workspace.isBlank()) ? "WorkMate Enterprise" : workspace.trim());

        Admin saved = adminRepository.save(admin);

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "message", "Admin registered successfully! Please log in.",
                "id", saved.getId(),
                "email", saved.getEmail()));
    }
}