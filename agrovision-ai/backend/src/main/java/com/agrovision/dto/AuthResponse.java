package com.agrovision.dto;

import com.agrovision.model.Farmer;
import lombok.AllArgsConstructor;
import lombok.Data;

@Data
@AllArgsConstructor
public class AuthResponse {
    private String token;
    private Farmer farmer;
}
