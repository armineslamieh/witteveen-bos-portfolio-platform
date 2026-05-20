package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.Size;
import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;

import java.math.BigDecimal;
import java.util.List;

public record ProjectCreateRequestDTO(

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
        BigDecimal budget,
        BigDecimal budgetSpent,
        List<Long> memberIds

) {
}
