package com.substring.agent.backend;

import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

import com.substring.agent.backend.entity.Admin;
import com.substring.agent.backend.repository.AdminRepository;

@SpringBootApplication
public class AiAgentBackendApplication {

	public static void main(String[] args) {
		SpringApplication.run(AiAgentBackendApplication.class, args);
	}

	@Bean
	CommandLineRunner seedAdmin(AdminRepository adminRepository) {
		return args -> {
			BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
			adminRepository.findByEmailIgnoreCase("admin@workmate.ai").ifPresentOrElse(
					existing -> {
						// If password was still plain text, hash it once
						if (!existing.getPassword().startsWith("$2a$")) {
							existing.setPassword(encoder.encode(existing.getPassword()));
							adminRepository.save(existing);
						}
					},
					() -> {
						Admin admin = new Admin(
								"WorkMate Admin",
								"admin@workmate.ai",
								encoder.encode("admin123"),
								"Admin",
								"WorkMate Enterprise");
						adminRepository.save(admin);
					});
		};
	}

}
