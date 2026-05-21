package nl.witteveenbos.wbpp.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import org.hibernate.annotations.JdbcTypeCode;
import lombok.Getter;
import lombok.Setter;
import nl.witteveenbos.wbpp.util.ProjectCodeGenerator;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.util.ArrayList;
import java.util.List;

@Entity
@Getter
@Setter
@Table(name = "projects")
public class Project {

    // Explicit no-args constructor to satisfy IDE parser (Lombok may not be available in editor)
    public Project() {
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Column(nullable = false, unique = true)
    private Integer code;

    @NotNull
    @Column(nullable = false)
    private String name;

    @Column(name = "short_name", length = 50)
    private String shortName;

    @Column(length = 500)
    private String description;

    @Column(name = "complexity_description", length = 500)
    private String complexityDescription;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "complexity_rating", columnDefinition = "complexity_rating")
    private ComplexityRating complexityRating;

    @Enumerated(EnumType.STRING)
    @NotNull
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(nullable = false, columnDefinition = "phase_type")
    private Phase phase = Phase.NEW_REQUEST;

    @Column(name = "is_complex", nullable = false)
    private boolean isComplex = false;

    @Column(length = 100)
    private String country;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_user_id")
    private User lead;

    // Replaces the old silent @ManyToMany — member_role is now accessible
    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProjectMember> members = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProjectTask> tasks = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<UpdateLog> logs = new ArrayList<>();

    //adding this for risks ???????
    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ProjectRisk> projectRisksList = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ClosureChecklistItem> closureChecklist = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<Milestone> milestones = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "project_status", nullable = false, columnDefinition = "project_status_type", length = 20)
    private ProjectStatus status = ProjectStatus.ON_TRACK;

    @Column(precision = 14, scale = 2)
    private BigDecimal budget;

    @Column(name = "budget_spent", precision = 14, scale = 2)
    private BigDecimal budgetSpent = BigDecimal.ZERO;


    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by_id")
    private User closedBy;

    @Enumerated(EnumType.STRING)
    @JdbcTypeCode(SqlTypes.NAMED_ENUM)
    @Column(name = "request_status", nullable = false, columnDefinition = "request_status_type")
    private RequestStatus requestStatus = RequestStatus.PENDING;


    // ── Auto-generation ────────────────────────────────────

    @PrePersist
    protected void generateCode() {
        if (this.code == null) {
            this.code = ProjectCodeGenerator.generateUniqueCode();
        }
    }

    // ── Convenience helpers ────────────────────────────────

    public void advancePhase() {
        this.phase = this.phase.next();
    }

    public int getTasksDone() {
        return (int) tasks.stream().filter(ProjectTask::isDone).count();
    }

    public boolean isAllChecklistDone() {
        return !closureChecklist.isEmpty()
                && closureChecklist.stream().allMatch(ClosureChecklistItem::isChecked);
    }

    /**
     * Convenience: get just the User objects from the members list
     */
    public List<User> getTeamUsers() {
        return members.stream().map(ProjectMember::getUser).toList();
    }

    /**
     * Add a member with a specific role
     */
    public void addMember(User user, UserRole role) {
        ProjectMember pm = new ProjectMember(this, user, String.valueOf(role));
        members.add(pm);
    }

    public void addRisk(ProjectRisk risk){
        projectRisksList.add(risk);
        risk.setProject(this);
    }

    public void addMilestone(Milestone milestone) {
        milestones.add(milestone);
        milestone.setProject(this);
    }

    public void addTask(ProjectTask projectTask){
        tasks.add(projectTask);
        projectTask.setProject(this);
    }



}