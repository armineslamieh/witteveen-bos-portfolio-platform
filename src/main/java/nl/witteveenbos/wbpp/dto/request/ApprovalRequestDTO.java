package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import nl.witteveenbos.wbpp.domain.Phase;

/**
 * Request body for requesting a phase transition approval.
 * 
 * Example:
 * POST /api/projects/5/request-approval
 * {
 *   "toPhase": "PROPOSAL"
 * }
 */
public record ApprovalRequestDTO(
        @NotNull
        Phase toPhase
) {
}
