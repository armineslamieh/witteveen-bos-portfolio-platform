package nl.witteveenbos.wbpp.dto.response;


public record UserLoginResponseDTO(
        String token,
        Long userId,
        String username,
        String fullName,
        String email,
        String role
) {
}