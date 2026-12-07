package com.itheaven.housesystem.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.itheaven.housesystem.entity.User;

public interface UserRepository extends JpaRepository<User, Long> {

	boolean existsByUsernameIgnoreCase(String username);

	Optional<User> findByUsernameIgnoreCase(String username);
}
