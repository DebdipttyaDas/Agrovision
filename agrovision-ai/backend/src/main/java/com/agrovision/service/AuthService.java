package com.agrovision.service;

import com.agrovision.model.Farmer;
import com.agrovision.repository.FarmerRepository;
import com.agrovision.security.JwtUtil;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Set;

@Service
public class AuthService {
    private static final Set<String> SUPPORTED_LANGUAGES = Set.of("en", "hi", "bn", "mr", "ta", "te", "pa");

    private final FarmerRepository farmerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;

    public AuthService(FarmerRepository farmerRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil, AuthenticationManager authenticationManager) {
        this.farmerRepository = farmerRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
        this.authenticationManager = authenticationManager;
    }

    public Farmer register(String fullName, String email, String password, String farmLocation, String preferredLanguage) {
        if (fullName == null || fullName.isBlank()) {
            throw new IllegalArgumentException("Full name is required");
        }
        if (email == null || email.isBlank()) {
            throw new IllegalArgumentException("Email is required");
        }
        if (password == null || password.length() < 6) {
            throw new IllegalArgumentException("Password must be at least 6 characters");
        }
        String normalizedEmail = email.trim().toLowerCase();
        if (farmerRepository.findByEmail(normalizedEmail).isPresent()) {
            throw new IllegalStateException("An account with this email already exists");
        }
        String lang = (preferredLanguage != null && SUPPORTED_LANGUAGES.contains(preferredLanguage.trim().toLowerCase()))
                ? preferredLanguage.trim().toLowerCase() : "en";

        Farmer farmer = Farmer.builder()
                .fullName(fullName.trim())
                .email(normalizedEmail)
                .password(passwordEncoder.encode(password))
                .farmLocation(farmLocation != null && !farmLocation.isBlank() ? farmLocation.trim() : "Nagpur, India")
                .preferredLanguage(lang)
                .build();
        return farmerRepository.save(farmer);
    }

    public String authenticate(String email, String password) {
        if (email == null || password == null) {
            throw new IllegalArgumentException("Email and password are required");
        }
        String normalizedEmail = email.trim().toLowerCase();
        authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(normalizedEmail, password));
        return jwtUtil.generateToken(normalizedEmail);
    }

    public Farmer getByEmail(String email) {
        return farmerRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new IllegalArgumentException("Farmer not found"));
    }

    public Farmer updateLanguage(String email, String language) {
        if (language == null || !SUPPORTED_LANGUAGES.contains(language.trim().toLowerCase())) {
            throw new IllegalArgumentException("Unsupported language code");
        }
        Farmer farmer = getByEmail(email);
        farmer.setPreferredLanguage(language.trim().toLowerCase());
        return farmerRepository.save(farmer);
    }
}
