package nl.witteveenbos.wbpp.dto.response;

import nl.witteveenbos.wbpp.domain.SeverityType;

public record ProjectRiskResponseDTO(
        Long id,
        String description,
        SeverityType severity
) {
}
