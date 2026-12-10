package br.com.contractflow.auth;

import br.com.contractflow.auth.dto.AuthResponse;
import br.com.contractflow.auth.dto.LoginRequest;
import br.com.contractflow.auth.dto.RegisterRequest;
import br.com.contractflow.shared.exception.BusinessRuleException;
import br.com.contractflow.user.User;
import br.com.contractflow.user.UserRepository;
import br.com.contractflow.user.UserResponse;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().toLowerCase().trim();
        if (userRepository.existsByEmail(normalizedEmail)) {
            throw new BusinessRuleException(
                    "EMAIL_ALREADY_REGISTERED",
                    "US01",
                    "Já existe uma conta cadastrada com este e-mail.",
                    HttpStatus.CONFLICT,
                    "email"
            );
        }

        User user = new User(req.name().trim(), normalizedEmail, passwordEncoder.encode(req.password()));
        userRepository.save(user);

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserResponse.from(user));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().toLowerCase().trim();
        User user = userRepository.findByEmail(normalizedEmail)
                .orElseThrow(() -> new BadCredentialsException("E-mail ou senha inválidos."));

        if (!user.isActive() || !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new BadCredentialsException("E-mail ou senha inválidos.");
        }

        String token = jwtService.generateToken(user);
        return new AuthResponse(token, UserResponse.from(user));
    }
}
