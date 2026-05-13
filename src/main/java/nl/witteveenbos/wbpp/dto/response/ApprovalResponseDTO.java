package nl.witteveenbos.wbpp.dto.response;

import java.time.LocalDateTime;

/**
 * Response body for all phase approval operations.
 * 
 * Contains full approval details including status, reviewers, and timeline.
 */
public record ApprovalResponseDTO(
        Long id,
        Long projectId,
        String projectName,
        String fromPhase,
        String toPhase,
        String status,
        String requestedByName,
        String reviewedByName,
        String comment,
        LocalDateTime requestedAt,
        LocalDateTime reviewedAt
) {
}
