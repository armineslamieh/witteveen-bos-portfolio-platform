package nl.witteveenbos.wbpp.domain;

/**
 * Status of a phase approval request.
 * Represents the lifecycle of a project phase transition approval.
 */
public enum ApprovalStatus {
    /**
     * Awaiting department leader review
     */
    PENDING,

    /**
     * Approved by department leader; phase transition can proceed
     */
    APPROVED,

    /**
     * Rejected by department leader; project phase stays unchanged
     */
    REJECTED
}
