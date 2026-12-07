package com.itheaven.housesystem.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.Base64;
import java.util.Optional;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.itheaven.housesystem.dto.LoginRequest;
import com.itheaven.housesystem.dto.RegisterRequest;
import com.itheaven.housesystem.entity.User;
import com.itheaven.housesystem.exception.ConflictException;
import com.itheaven.housesystem.exception.InvalidCredentialsException;
import com.itheaven.housesystem.repository.UserRepository;
import com.itheaven.housesystem.security.JwtService;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

	@Mock
	private UserRepository userRepository;

	@Mock
	private PasswordEncoder passwordEncoder;

	private AuthService authService;
	private JwtService jwtService;

	@BeforeEach
	void setUp() {
		String secret = Base64.getEncoder().encodeToString(new byte[32]);
		jwtService = new JwtService(secret, 3_600_000);
		authService = new AuthService(userRepository, passwordEncoder, jwtService);
	}

	@Test
	void registerStoresHashedPasswordAndReturnsValidToken() {
		when(userRepository.existsByUsernameIgnoreCase("alex")).thenReturn(false);
		when(passwordEncoder.encode("house-password")).thenReturn("bcrypt-hash");
		when(userRepository.save(any(User.class))).thenAnswer(invocation -> invocation.getArgument(0));

		var response = authService.register(new RegisterRequest(" Alex ", "house-password"));

		assertEquals("alex", response.username());
		assertEquals("Bearer", response.tokenType());
		assertEquals("alex", jwtService.extractUsername(response.accessToken()));
		assertEquals(3_600, response.expiresIn());
		verify(userRepository).save(any(User.class));
	}

	@Test
	void registerRejectsDuplicateUsername() {
		when(userRepository.existsByUsernameIgnoreCase("alex")).thenReturn(true);

		assertThrows(ConflictException.class,
				() -> authService.register(new RegisterRequest("Alex", "house-password")));
	}

	@Test
	void loginReturnsTokenForValidCredentials() {
		User user = new User("alex", "bcrypt-hash");
		when(userRepository.findByUsernameIgnoreCase("alex")).thenReturn(Optional.of(user));
		when(passwordEncoder.matches("house-password", "bcrypt-hash")).thenReturn(true);

		var response = authService.login(new LoginRequest("Alex", "house-password"));

		assertEquals("alex", jwtService.extractUsername(response.accessToken()));
	}

	@Test
	void loginRejectsInvalidCredentials() {
		when(userRepository.findByUsernameIgnoreCase("alex")).thenReturn(Optional.empty());

		assertThrows(InvalidCredentialsException.class,
				() -> authService.login(new LoginRequest("alex", "wrong-password")));
	}
}
