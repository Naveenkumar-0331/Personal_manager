package com.lifeos;

import com.lifeos.dto.AuthRequest;
import com.lifeos.dto.AuthResponse;
import com.lifeos.service.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("h2")
public class AuthIntegrationTest {

    @Autowired
    private AuthService authService;

    @Test
    void testRegisterAndLoginIntegration() {
        AuthRequest req = new AuthRequest("testuser@example.com", "password123", "Test User");

        AuthResponse regRes = authService.register(req);

        assertNotNull(regRes);
        assertNotNull(regRes.getToken());
        assertEquals("testuser@example.com", regRes.getEmail());
        assertEquals("Test User", regRes.getFullName());
        assertNotNull(regRes.getPreferences());

        // Login
        AuthRequest loginReq = new AuthRequest("testuser@example.com", "password123", null);
        AuthResponse loginRes = authService.login(loginReq);

        assertNotNull(loginRes);
        assertNotNull(loginRes.getToken());
        assertEquals("testuser@example.com", loginRes.getEmail());
    }
}
