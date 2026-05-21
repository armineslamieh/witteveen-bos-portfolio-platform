package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.Size;

public record ProjectCreationWorkspaceRequestDTO(
        String name,
        String shortName,
        @Size(max = 100)
        String country,
        String clientName,
        String clientEmail,
        String clientPhone
) {
}