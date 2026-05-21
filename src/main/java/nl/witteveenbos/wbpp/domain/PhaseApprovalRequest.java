package nl.witteveenbos.wbpp.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.JdbcTypeCode;

import java.time.LocalDateTime;

import org.hibernate.type.SqlTypes;

/**
 * Represents a request to transition a project from one phase to the next.
 * Each transition requires approval by a DEPARTMENT_LEADER.
 * 
 * Audit trail:
 * - requested_at: when the transition was requested
 * - reviewed_at: when approved or rejected (null if pending)
 * - requested_by: who requested the transition (typically PROJECT_LEADER)
 * - reviewed_by: who approved/rejected (DEPARTMENT_LEADER)
 */
@Entity
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "phase_approval_requests")
public class PhaseApprovalRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @NotNull
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "from_phase", nullable = false, columnDefinition = "phase_type", length = 20)
    private Phase fromPhase;

    @NotNull
    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "to_phase", nullable = false, columnDefinition = "phase_type", length = 20)
    private Phase toPhase;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "requested_by", nullable = false)
    private User requestedBy;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by", nullable = true)
    private User reviewedBy;

    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 20)
    private ApprovalStatus status = ApprovalStatus.PENDING;

    @Column(name = "comment", length = 1000)
    private String comment;

    @NotNull
    @Column(name = "requested_at", nullable = false, updatable = false)
    private LocalDateTime requestedAt;

    @Column(name = "reviewed_at", nullable = true)
    private LocalDateTime reviewedAt;

    // ── Lifecycle hooks ────────────────────────────────────

    @PrePersist
    protected void onCreate() {
        if (this.requestedAt == null) {
            this.requestedAt = LocalDateTime.now();
        }
    }

    // ── Convenience helpers ────────────────────────────────

    public boolean isPending() {
        return status == ApprovalStatus.PENDING;
    }

    public boolean isApproved() {
        return status == ApprovalStatus.APPROVED;
    }

    public boolean isRejected() {
        return status == ApprovalStatus.REJECTED;
    }

    // Explicit getters/setters for phases to satisfy IDE/static analysis when Lombok isn't active
    public Phase getFromPhase() {
        return this.fromPhase;
    }

    public void setFromPhase(Phase fromPhase) {
        this.fromPhase = fromPhase;
    }

    public Phase getToPhase() {
        return this.toPhase;
    }

    public void setToPhase(Phase toPhase) {
        this.toPhase = toPhase;
    }
}
