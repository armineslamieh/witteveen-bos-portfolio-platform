package nl.witteveenbos.wbpp.dto.response;

public record MemberDTO(
        Long userId,
        String fullName,
        String role
) {
}
