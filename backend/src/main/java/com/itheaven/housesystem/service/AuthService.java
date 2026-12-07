package com.itheaven.housesystem.service;

import java.nio.charset.StandardCharsets;
import java.util.Locale;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.itheaven.housesystem.dto.AuthResponse;
import com.itheaven.housesystem.dto.LoginRequest;
import com.itheaven.housesystem.dto.RegisterRequest;
import com.itheaven.housesystem.entity.User;
import com.itheaven.housesystem.exception.BadRequestException;
import com.itheaven.housesystem.exception.ConflictException;
import com.itheaven.housesystem.exception.InvalidCredentialsException;
import com.itheaven.housesystem.repository.UserRepository;
import com.itheaven.housesystem.security.JwtService;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;

	public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
	}

	@Transactional
	public AuthResponse register(RegisterRequest request) {
		String username = normalizeUsername(request.username());
		if (userRepository.existsByUsernameIgnoreCase(username)) {
			throw new ConflictException("Username is already registered");
		}
		if (request.password().getBytes(StandardCharsets.UTF_8).length > 72) {
			throw new BadRequestException("Password must be at most 72 UTF-8 bytes");
		}

		try {
			User user = userRepository.save(new User(username, passwordEncoder.encode(request.password())));
			return createResponse(user.getUsername());
		} catch (DataIntegrityViolationException exception) {
			throw new ConflictException("Username is already registered");
		}
	}

	@Transactional(readOnly = true)
	public AuthResponse login(LoginRequest request) {
		String username = normalizeUsername(request.username());
		User user = userRepository.findByUsernameIgnoreCase(username)
				.orElseThrow(InvalidCredentialsException::new);
		if (!passwordEncoder.matches(request.password(), user.getPassword())) {
			throw new InvalidCredentialsException();
		}
		return createResponse(user.getUsername());
	}

	private AuthResponse createResponse(String username) {
		return new AuthResponse("Bearer", jwtService.createToken(username), jwtService.getExpirationSeconds(), username);
	}

	private String normalizeUsername(String username) {
		return username.trim().toLowerCase(Locale.ROOT);
	}
}
