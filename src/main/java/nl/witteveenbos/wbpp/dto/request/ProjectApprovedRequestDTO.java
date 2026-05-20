package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.Size;
import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;

import java.util.List;

public record ProjectApprovedRequestDTO(
        String name,
        String shortName,
        @Size(max = 500)
        String description,
        Long clientId,
        Long leadUserId,
        String country,
        Phase phase,
        boolean isComplex,
        ComplexityRating complexityRating,
        String complexityDescription,
        List<Long> memberIds;
) {
}
