package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.Size;
import nl.witteveenbos.wbpp.domain.Phase;

public record ProjectApprovedRequestDTO(
        String name,
        String shortName,
        @Size(max = 500)
        String description,
        Long clientId,
        Long leadUserId,
        String country,
        Phase phase,
) {
}
