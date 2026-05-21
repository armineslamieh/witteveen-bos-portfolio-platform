package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.*;
import nl.witteveenbos.wbpp.dto.request.RiskDTO;
import nl.witteveenbos.wbpp.dto.response.ApprovalResponseDTO;
import nl.witteveenbos.wbpp.repository.PhaseApprovalRequestRepository;
import nl.witteveenbos.wbpp.repository.ProjectRepository;
import nl.witteveenbos.wbpp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

/**
 * Orchestrates phase transition approvals.
 * 
 * Workflow:
 * 1. PROJECT_LEADER requests a phase transition
 * 2. DEPARTMENT_LEADER reviews and approves/rejects
 * 3. On approval: phase advances, risks are saved (if NR→Proposal), complexity is recalculated
 * 4. On rejection: phase stays, can re-request
 */
@Service
public class PhaseApprovalService {

    private final PhaseApprovalRequestRepository approvalRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ComplexityService complexityService;
    private final ProjectRiskService projectRiskService;
    private final NotificationService notificationService;

    public PhaseApprovalService(
            PhaseApprovalRequestRepository approvalRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            ComplexityService complexityService,
            ProjectRiskService projectRiskService,
            NotificationService notificationService) {
        this.approvalRepository = approvalRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.complexityService = complexityService;
        this.projectRiskService = projectRiskService;
        this.notificationService = notificationService;
    }

    /**
     * Create a new phase transition approval request.
     * 
     * Validates:
     * - No PENDING approval already exists for this project
     * - toPhase is the next phase in sequence
     * - Requestor is a valid user
     */
    @Transactional
    public ApprovalResponseDTO requestApproval(Long projectId, Phase toPhase, Long requestedByUserId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        User requestedBy = userRepository.findById(requestedByUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        // Validate: no pending approval already exists
        if (approvalRepository.findTopByProjectIdAndStatusOrderByRequestedAtDesc(projectId, ApprovalStatus.PENDING).isPresent()) {
            throw new RuntimeException("Approval already pending for this project");
        }

        // Validate: toPhase is the next phase in sequence
        Phase nextPhase = project.getPhase().next();
        if (!nextPhase.equals(toPhase)) {
            throw new RuntimeException(
                    String.format("Invalid phase transition: %s → %s. Expected next phase: %s",
                            project.getPhase(), toPhase, nextPhase)
            );
        }

        // Create and save the approval request
        PhaseApprovalRequest approval = new PhaseApprovalRequest();
        approval.setProject(project);
        approval.setFromPhase(project.getPhase());
        approval.setToPhase(toPhase);
        approval.setRequestedBy(requestedBy);
        approval.setStatus(ApprovalStatus.PENDING);

        PhaseApprovalRequest saved = approvalRepository.save(approval);

        // Mark the project as having a pending request (on hold)
        project.setRequestStatus(RequestStatus.PENDING);
        projectRepository.save(project);

        return toDTO(saved);
    }

    /**
     * Approve a phase transition.
     * 
     * For NEW_REQUEST→PROPOSAL: initial risks must be provided to calculate complexity.
     * 
     * Validates:
     * - Approval exists and is PENDING
     * - Reviewer has DEPARTMENT_LEADER role
     * - If NR→Proposal and initialRisks provided: saves risks and recalculates complexity
     */
    @Transactional
        public ApprovalResponseDTO approveTransition(
            Long approvalId,
            Long reviewedByUserId,
            String comment,
            List<RiskDTO> initialRisks,
            String complexityDescription) {

        PhaseApprovalRequest approval = approvalRepository.findById(approvalId)
                .orElseThrow(() -> new RuntimeException("Approval not found"));

        if (!approval.isPending()) {
            throw new RuntimeException("Approval is not in PENDING status");
        }

        User reviewedBy = userRepository.findById(reviewedByUserId)
                .orElseThrow(() -> new RuntimeException("Reviewer user not found"));

        // Validate: reviewer must be DEPARTMENT_LEADER
        if (reviewedBy.getRole() != UserRole.DEPARTMENT_LEADER) {
            throw new RuntimeException("Only DEPARTMENT_LEADER can approve transitions");
        }

        // If NEW_REQUEST→PROPOSAL: save initial risks before advancing phase
        if (approval.getFromPhase() == Phase.NEW_REQUEST && 
            approval.getToPhase() == Phase.PROPOSAL &&
            initialRisks != null && !initialRisks.isEmpty()) {
            
            for (RiskDTO riskDTO : initialRisks) {
                ProjectRisk risk = new ProjectRisk();
                risk.setProject(approval.getProject());
                risk.setDescription(riskDTO.description());
                risk.setSeverity(riskDTO.severity());
                projectRiskService.addRisk(approval.getProject().getId(), risk);
            }

            // After risks are saved, recalculate complexity
            complexityService.recalculate(approval.getProject().getId());

            // Reload project to inspect updated complexity/rating set by complexityService
            Project reloaded = projectRepository.findById(approval.getProject().getId())
                    .orElseThrow(() -> new RuntimeException("Project not found after recalculation"));

            if (reloaded.isComplex()) {
                if (complexityDescription == null || complexityDescription.trim().isEmpty()) {
                    throw new RuntimeException("Complexity description is required when project is classified as complex");
                }
                reloaded.setComplexityDescription(complexityDescription.trim());
                projectRepository.save(reloaded);
            }
        }

        // Mark as approved
        approval.setStatus(ApprovalStatus.APPROVED);
        approval.setReviewedBy(reviewedBy);
        approval.setReviewedAt(LocalDateTime.now());
        approval.setComment(comment);

        // Advance the project phase
        Project project = approval.getProject();
        // Clear the pending flag and mark as approved
        project.setRequestStatus(RequestStatus.APPROVED);
        project.advancePhase();
        projectRepository.save(project);

        notificationService.notify(
            notificationService.getProjectMembers(project),
            reviewedBy,
            project,
            NotificationType.PHASE_CHANGED,
            "project",
            project.getId(),
            project.getName() + " advanced to " + project.getPhase().name().replace('_', ' ')
        );

        PhaseApprovalRequest saved = approvalRepository.save(approval);

        return toDTO(saved);
    }

    /**
     * Reject a phase transition.
     * 
     * Project phase does NOT change.
     * Comment is required for audit trail.
     */
    @Transactional
    public ApprovalResponseDTO rejectTransition(
            Long approvalId,
            Long reviewedByUserId,
            String comment) {

        PhaseApprovalRequest approval = approvalRepository.findById(approvalId)
                .orElseThrow(() -> new RuntimeException("Approval not found"));

        if (!approval.isPending()) {
            throw new RuntimeException("Approval is not in PENDING status");
        }

        if (comment == null || comment.trim().isEmpty()) {
            throw new RuntimeException("Rejection comment is required");
        }

        User reviewedBy = userRepository.findById(reviewedByUserId)
                .orElseThrow(() -> new RuntimeException("Reviewer user not found"));

        // Validate: reviewer must be DEPARTMENT_LEADER
        if (reviewedBy.getRole() != UserRole.DEPARTMENT_LEADER) {
            throw new RuntimeException("Only DEPARTMENT_LEADER can reject transitions");
        }

        // Mark as rejected
        approval.setStatus(ApprovalStatus.REJECTED);
        approval.setReviewedBy(reviewedBy);
        approval.setReviewedAt(LocalDateTime.now());
        approval.setComment(comment);

        // Note: project phase is NOT changed
        // Mark project request as rejected
        Project project = approval.getProject();
        project.setRequestStatus(RequestStatus.REJECTED);
        projectRepository.save(project);
        PhaseApprovalRequest saved = approvalRepository.save(approval);

        return toDTO(saved);
    }

    /**
     * Get all PENDING approval requests across all projects.
     * Used by DEPARTMENT_LEADER to view their approval queue.
     */
    @Transactional(readOnly = true)
    public List<ApprovalResponseDTO> getPendingRequests() {
        System.out.println("TRACE approvals queue service invoked");
        return approvalRepository.findByStatus(ApprovalStatus.PENDING)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    /**
     * Get full approval history for a project.
     * Ordered by request date descending (most recent first).
     */
    @Transactional(readOnly = true)
    public List<ApprovalResponseDTO> getApprovalHistoryForProject(Long projectId) {
        return approvalRepository.findByProjectIdOrderByRequestedAtDesc(projectId)
                .stream()
                .map(this::toDTO)
                .toList();
    }

    // ── Helpers ────────────────────────────────────────────

    private ApprovalResponseDTO toDTO(PhaseApprovalRequest approval) {
        return new ApprovalResponseDTO(
                approval.getId(),
                approval.getProject().getId(),
                approval.getProject().getName(),
                approval.getFromPhase().name(),
                approval.getToPhase().name(),
                approval.getStatus().name(),
                approval.getRequestedBy().getFullName(),
                approval.getReviewedBy() != null ? approval.getReviewedBy().getFullName() : null,
                approval.getComment(),
                approval.getRequestedAt(),
                approval.getReviewedAt()
        );
    }
}
