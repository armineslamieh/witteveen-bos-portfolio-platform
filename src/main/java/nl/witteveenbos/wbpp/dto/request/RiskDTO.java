package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import nl.witteveenbos.wbpp.domain.SeverityType;

/**
 * Represents a single risk to be added during approval.
 * Used in ApprovalReviewDTO.initialRisks.
 */
public record RiskDTO(
        @NotNull
        @Size(max = 500)
        String description,

        @NotNull
        SeverityType severity
) {
}
