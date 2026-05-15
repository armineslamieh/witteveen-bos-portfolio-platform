package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.Size;
import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;

import java.math.BigDecimal;
import java.util.List;

public record ProjectRequestDTO(
        String name,
        String shortName,
        @Size(max = 500)
        String description,
        Long clientId,
        Long leadUserId,
        Phase phase,
        boolean isComplex,
        String country,
        BigDecimal budget,
        BigDecimal budgetSpent,
        ComplexityRating complexityRating,
        String complexityDescription,

        //use ids (all as team members)
        List<Long> memberIds
) {
}
