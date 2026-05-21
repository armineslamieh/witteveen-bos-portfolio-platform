package nl.witteveenbos.wbpp.dto.response;

import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;
import nl.witteveenbos.wbpp.domain.ProjectStatus;

import java.math.BigDecimal;
import java.util.List;

public record ProjectApprovedResponseDTO(

        Long id,
        Integer code,

        String name,
        String shortName,
        String description,

        String clientName,
        Long clientId,
        String clientEmail,
        String clientPhone,

        String leadName,
        Long leadUserId,

        Phase phase,
        ProjectStatus status,
        boolean isComplex,
        String country,

        BigDecimal budget,
        BigDecimal budgetSpent,
        ComplexityRating complexityRating,
        String complexityDescription,
        List<MemberDTO> members
) {
}
