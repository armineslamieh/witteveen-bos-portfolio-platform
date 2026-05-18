package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.ApprovalStatus;
import nl.witteveenbos.wbpp.domain.PhaseApprovalRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface PhaseApprovalRequestRepository extends JpaRepository<PhaseApprovalRequest, Long> {

    /**
     * Find all approval requests for a project, ordered by request date descending.
     * Full approval history.
     */
    @Query("""
            SELECT par FROM PhaseApprovalRequest par
            WHERE par.project.id = :projectId
            ORDER BY par.requestedAt DESC
            """)
    List<PhaseApprovalRequest> findByProjectIdOrderByRequestedAtDesc(Long projectId);

    /**
     * Find the most recent (pending or latest) approval request for a project.
     */
    @Query("""
            SELECT par FROM PhaseApprovalRequest par
            WHERE par.project.id = :projectId
            AND par.status = :status
            ORDER BY par.requestedAt DESC
            """)
    Optional<PhaseApprovalRequest> findTopByProjectIdAndStatusOrderByRequestedAtDesc(Long projectId, ApprovalStatus status);

    /**
     * Find all requests with a specific status across all projects.
     * Used by department leader to find their pending queue.
     */
    List<PhaseApprovalRequest> findByStatus(ApprovalStatus status);

    /**
     * Find all PENDING requests for a specific project.
     */
    List<PhaseApprovalRequest> findByProjectIdAndStatus(Long projectId, ApprovalStatus status);
}
