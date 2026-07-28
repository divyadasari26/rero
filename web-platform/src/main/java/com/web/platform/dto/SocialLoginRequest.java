package com.web.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SocialLoginRequest {
    private String email;
    private String name;
    private String provider; // GOOGLE, GITHUB, LINKEDIN
    private String providerId;
}
