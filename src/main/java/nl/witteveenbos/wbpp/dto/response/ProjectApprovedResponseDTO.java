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

        String leadName,
        Long leadUserId,

        Phase phase,
        ProjectStatus status,
        String country,

        BigDecimal budget,
        BigDecimal budgetSpent,
        ComplexityRating complexityRating,
        List<MemberDTO> members
) {
}
