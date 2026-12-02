package com.agrovision.dto;

import lombok.Data;

@Data
public class RegisterRequest {
    private String fullName;
    private String email;
    private String password;
    private String farmLocation;
    private String preferredLanguage = "en";
}
