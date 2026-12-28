package com.lifeos.service;

import com.lifeos.dto.*;
import com.lifeos.exception.BadRequestException;
import com.lifeos.exception.ResourceNotFoundException;

import com.lifeos.model.User;
import com.lifeos.model.UserPreference;
import com.lifeos.repository.UserPreferenceRepository;
import com.lifeos.repository.UserRepository;
import com.lifeos.security.JwtTokenProvider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class AuthService {

    @org.springframework.beans.factory.annotation.Value("${app.allow-registration:true}")
    private boolean allowRegistration = true;

    private final UserRepository userRepository;
    private final UserPreferenceRepository userPreferenceRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider tokenProvider;

    public AuthService(UserRepository userRepository,
                       UserPreferenceRepository userPreferenceRepository,
                       PasswordEncoder passwordEncoder,
                       JwtTokenProvider tokenProvider) {
        this.userRepository = userRepository;
        this.userPreferenceRepository = userPreferenceRepository;
        this.passwordEncoder = passwordEncoder;
        this.tokenProvider = tokenProvider;
    }

    @Transactional
    public AuthResponse register(AuthRequest request) {
        if (!allowRegistration) {
            throw new com.lifeos.exception.BadRequestException("New sign-ups are turned off on this server");
        }
        if (userRepository.existsByEmail(request.getEmail().toLowerCase())) {
            throw new BadRequestException("Email address is already registered");
        }

        String userId = UUID.randomUUID().toString();
        User user = new User(
                userId,
                request.getEmail().toLowerCase(),
                passwordEncoder.encode(request.getPassword()),
                request.getFullName() != null ? request.getFullName() : "LifeOS User"
        );

        UserPreference preference = new UserPreference(user);
        user.setUserPreference(preference);

        userRepository.save(user);

        String token = tokenProvider.generateToken(user.getId(), user.getEmail());
        UserPreferenceDto prefDto = mapPreferenceToDto(preference);

        return new AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), prefDto);
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthRequest request) {
        User user = userRepository.findByEmail(request.getEmail().toLowerCase())
                .orElseThrow(() -> new BadRequestException("Invalid email or password"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadRequestException("Invalid email or password");
        }

        String token = tokenProvider.generateToken(user.getId(), user.getEmail());
        UserPreference preference = user.getUserPreference();
        UserPreferenceDto prefDto = preference != null ? mapPreferenceToDto(preference) : new UserPreferenceDto();

        return new AuthResponse(token, user.getId(), user.getEmail(), user.getFullName(), prefDto);
    }

    @Transactional(readOnly = true)
    public UserDto getCurrentUser(String userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        UserPreference preference = user.getUserPreference();
        UserPreferenceDto prefDto = preference != null ? mapPreferenceToDto(preference) : new UserPreferenceDto();

        return new UserDto(user.getId(), user.getEmail(), user.getFullName(), prefDto);
    }

    public UserPreferenceDto mapPreferenceToDto(UserPreference pref) {
        return new UserPreferenceDto(
                pref.getTimeZone(),
                pref.getPreferredCurrency(),
                pref.getWeekStart(),
                pref.getTheme(),
                pref.getDailyProductivityTarget()
        );
    }
}
