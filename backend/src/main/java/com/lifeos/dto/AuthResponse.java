package com.lifeos.dto;

public class AuthResponse {
    private String token;
    private String userId;
    private String email;
    private String fullName;
    private UserPreferenceDto preferences;

    public AuthResponse() {}

    public AuthResponse(String token, String userId, String email, String fullName, UserPreferenceDto preferences) {
        this.token = token;
        this.userId = userId;
        this.email = email;
        this.fullName = fullName;
        this.preferences = preferences;
    }

    public String getToken() { return token; }
    public void setToken(String token) { this.token = token; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public UserPreferenceDto getPreferences() { return preferences; }
    public void setPreferences(UserPreferenceDto preferences) { this.preferences = preferences; }
}
