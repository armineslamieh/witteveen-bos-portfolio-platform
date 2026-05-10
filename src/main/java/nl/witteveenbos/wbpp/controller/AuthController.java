package nl.witteveenbos.wbpp.controller;


import jakarta.validation.Valid;
import lombok.AllArgsConstructor;
import nl.witteveenbos.wbpp.dto.request.UserLoginRequestDTO;
import nl.witteveenbos.wbpp.dto.response.UserLoginResponseDTO;
import nl.witteveenbos.wbpp.service.AuthService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@AllArgsConstructor
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;

    @PostMapping("/login")
    public UserLoginResponseDTO login(@Valid @RequestBody UserLoginRequestDTO userLoginRequestDTO) {
        return authService.login(userLoginRequestDTO);
    }

}