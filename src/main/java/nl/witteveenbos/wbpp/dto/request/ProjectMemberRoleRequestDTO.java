package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import nl.witteveenbos.wbpp.domain.UserRole;

public record ProjectMemberRoleRequestDTO(
        @NotNull
        UserRole memberRole
) {
}
