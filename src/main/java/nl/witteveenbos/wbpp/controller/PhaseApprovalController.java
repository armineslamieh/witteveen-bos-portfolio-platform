package nl.witteveenbos.wbpp.controller;

import lombok.AllArgsConstructor;
import nl.witteveenbos.wbpp.dto.request.ApprovalRequestDTO;
import nl.witteveenbos.wbpp.dto.request.ApprovalReviewDTO;
import nl.witteveenbos.wbpp.dto.response.ApprovalResponseDTO;
import nl.witteveenbos.wbpp.service.PhaseApprovalService;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * API for project phase approval workflow.
 * 
 * Endpoints:
 * - POST /api/projects/{id}/request-approval — Project lead requests phase transition
 * - POST /api/approvals/{id}/approve — Department leader approves transition
 * - POST /api/approvals/{id}/reject — Department leader rejects transition
 * - GET /api/approvals/pending — Department leader views their pending approvals
 * - GET /api/projects/{id}/approvals — View approval history for a project
 */
@RestController
@AllArgsConstructor
public class PhaseApprovalController {

    private final PhaseApprovalService phaseApprovalService;

    /**
     * Request a phase transition approval.
     * 
     * POST /api/projects/{id}/request-approval
     * 
     * Role: PROJECT_LEADER
     * Body: { "toPhase": "PROPOSAL" }
     * 
     * Returns: ApprovalResponseDTO with status PENDING
     */
    @PostMapping("/api/projects/{projectId}/request-approval")
    @PreAuthorize("hasRole('PROJECT_LEADER') or hasRole('PROJECT_MANAGER')")
    public ApprovalResponseDTO requestApproval(
            @PathVariable Long projectId,
            @RequestBody ApprovalRequestDTO requestDTO) {

        Long requestedByUserId = getCurrentUserId();

        return phaseApprovalService.requestApproval(projectId, requestDTO.toPhase(), requestedByUserId);
    }

    /**
     * Approve a phase transition.
     * 
     * POST /api/approvals/{id}/approve
     * 
     * Role: DEPARTMENT_LEADER
     * Body: {
     *   "comment": "Looks good",
     *   "initialRisks": [...]  // only required for NEW_REQUEST->PROPOSAL
     * }
     * 
     * Returns: ApprovalResponseDTO with status APPROVED, updated reviewedAt, reviewedBy
     */
    @PostMapping("/api/approvals/{approvalId}/approve")
    @PreAuthorize("hasRole('DEPARTMENT_LEADER')")
    @ResponseStatus(HttpStatus.OK)
        public ApprovalResponseDTO approveTransition(
            @PathVariable Long approvalId,
            @RequestBody ApprovalReviewDTO reviewDTO) {

        Long reviewedByUserId = getCurrentUserId();

        return phaseApprovalService.approveTransition(
            approvalId,
            reviewedByUserId,
            reviewDTO.comment(),
            reviewDTO.initialRisks(),
            reviewDTO.complexityDescription()
        );
        }

    /**
     * Reject a phase transition.
     * 
     * POST /api/approvals/{id}/reject
     * 
     * Role: DEPARTMENT_LEADER
     * Body: {
     *   "comment": "Need more detail on scope"  // required
     * }
     * 
     * Returns: ApprovalResponseDTO with status REJECTED, updated reviewedAt, reviewedBy
     * Project phase does NOT change.
     */
    @PostMapping("/api/approvals/{approvalId}/reject")
    @PreAuthorize("hasRole('DEPARTMENT_LEADER')")
    @ResponseStatus(HttpStatus.OK)
    public ApprovalResponseDTO rejectTransition(
            @PathVariable Long approvalId,
            @RequestBody ApprovalReviewDTO reviewDTO) {

        Long reviewedByUserId = getCurrentUserId();

        return phaseApprovalService.rejectTransition(
                approvalId,
                reviewedByUserId,
                reviewDTO.comment()
        );
    }

    /**
     * Get all pending approval requests.
     * 
     * GET /api/approvals/pending
     * 
     * Returns: List<ApprovalResponseDTO> of all PENDING requests across all projects
     */
    @GetMapping("/api/approvals/queue")
    @PreAuthorize("hasRole('DEPARTMENT_LEADER')")
    public List<ApprovalResponseDTO> getPendingApprovals() {
        System.out.println("TRACE approvals queue controller invoked");
        return phaseApprovalService.getPendingRequests();
    }

    /**
     * Get approval history for a project.
     * 
     * GET /api/projects/{id}/approvals
     * 
     * Role: PROJECT_LEADER or DEPARTMENT_LEADER
     * 
     * Returns: List<ApprovalResponseDTO> ordered by request date (newest first)
     */
    @GetMapping("/api/projects/{projectId}/approvals")
    @PreAuthorize("hasRole('PROJECT_LEADER') or hasRole('PROJECT_MANAGER') or hasRole('DEPARTMENT_LEADER')")
    public List<ApprovalResponseDTO> getApprovalHistory(@PathVariable Long projectId) {
        return phaseApprovalService.getApprovalHistoryForProject(projectId);
    }

    // ── Helpers ────────────────────────────────────────────

    /**
     * Extract current user ID from Spring Security context.
     * The principal is populated by UserDetailsServiceImpl during authentication.
     */
    private Long getCurrentUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Object principal = auth.getPrincipal();
        
        if (principal instanceof nl.witteveenbos.wbpp.domain.User user) {
            return user.getId();
        }
        
        throw new RuntimeException("Current user not found in security context");
    }
}
