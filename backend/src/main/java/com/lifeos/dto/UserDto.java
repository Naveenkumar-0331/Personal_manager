package com.lifeos.dto;

public class UserDto {
    private String id;
    private String email;
    private String fullName;
    private UserPreferenceDto preferences;

    public UserDto() {}

    public UserDto(String id, String email, String fullName, UserPreferenceDto preferences) {
        this.id = id;
        this.email = email;
        this.fullName = fullName;
        this.preferences = preferences;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public UserPreferenceDto getPreferences() { return preferences; }
    public void setPreferences(UserPreferenceDto preferences) { this.preferences = preferences; }
}
