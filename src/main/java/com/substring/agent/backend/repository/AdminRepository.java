package com.substring.agent.backend.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.substring.agent.backend.entity.Admin;

public interface AdminRepository extends JpaRepository<Admin,Long>{

    Optional<Admin> findByEmailIgnoreCase(String email);
    
}
