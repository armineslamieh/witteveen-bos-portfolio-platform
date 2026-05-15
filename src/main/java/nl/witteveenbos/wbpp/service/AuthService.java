package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.User;
import nl.witteveenbos.wbpp.dto.request.UserLoginRequestDTO;
import nl.witteveenbos.wbpp.dto.response.UserLoginResponseDTO;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Service;

@Service
public class AuthService  {

    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;


    public AuthService(AuthenticationManager authenticationManager, JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public UserLoginResponseDTO login(UserLoginRequestDTO userLoginRequestDTO) {
        Authentication authentication = authenticationManager.authenticate(new UsernamePasswordAuthenticationToken(userLoginRequestDTO.username(), userLoginRequestDTO.password()
        ));

        // the user (logged in)
        User user = (User) authentication.getPrincipal();

        String token = jwtService.generateToken(user);

        return new UserLoginResponseDTO(
                token,
                user.getId(),
                user.getUsername(),
                user.getFullName(),
                user.getEmail(),
                user.getRole().name());

    }
}
