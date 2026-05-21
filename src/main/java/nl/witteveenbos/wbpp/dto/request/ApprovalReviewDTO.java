package nl.witteveenbos.wbpp.dto.request;

import java.util.List;

/**
 * Request body for approving or rejecting a phase transition.
 * 
 * For approval:
 * - comment: optional
 * - initialRisks: required only when NEW_REQUEST→PROPOSAL (can be empty list)
 * 
 * For rejection:
 * - comment: required
 * - initialRisks: ignored
 * 
 * Example (approval):
 * POST /api/approvals/123/approve
 * {
 *   "comment": "Approved. Initial risks look manageable.",
 *   "initialRisks": [
 *     {"description": "Budget overrun due to inflation", "severity": "MEDIUM"},
 *     {"description": "Team availability", "severity": "LOW"}
 *   ]
 * }
 * 
 * Example (rejection):
 * POST /api/approvals/123/reject
 * {
 *   "comment": "Requires more detail on project scope before approval."
 * }
 */
public record ApprovalReviewDTO(
        String comment,
        List<RiskDTO> initialRisks,
        String complexityDescription
) {
}
