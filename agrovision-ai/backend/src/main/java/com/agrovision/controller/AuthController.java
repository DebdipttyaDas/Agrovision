package com.agrovision.controller;

import com.agrovision.dto.AuthRequest;
import com.agrovision.dto.AuthResponse;
import com.agrovision.dto.RegisterRequest;
import com.agrovision.model.Farmer;
import com.agrovision.service.AuthService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/register")
    public ResponseEntity<AuthResponse> register(@RequestBody RegisterRequest request) {
        Farmer farmer = authService.register(
                request.getFullName(), request.getEmail(),
                request.getPassword(), request.getFarmLocation(),
                request.getPreferredLanguage());
        String token = authService.authenticate(farmer.getEmail(), request.getPassword());
        return new ResponseEntity<>(new AuthResponse(token, farmer), HttpStatus.CREATED);
    }

    @PostMapping("/login")
    public ResponseEntity<AuthResponse> login(@RequestBody AuthRequest request) {
        String token = authService.authenticate(request.getEmail(), request.getPassword());
        Farmer farmer = authService.getByEmail(request.getEmail());
        return ResponseEntity.ok(new AuthResponse(token, farmer));
    }

    @GetMapping("/me")
    public ResponseEntity<Farmer> me(Authentication authentication) {
        Farmer farmer = authService.getByEmail(authentication.getName());
        return ResponseEntity.ok(farmer);
    }

    @PatchMapping("/language")
    public ResponseEntity<Farmer> updateLanguage(Authentication authentication, @RequestBody Map<String, String> payload) {
        String lang = payload.get("language");
        Farmer updated = authService.updateLanguage(authentication.getName(), lang);
        return ResponseEntity.ok(updated);
    }
}
