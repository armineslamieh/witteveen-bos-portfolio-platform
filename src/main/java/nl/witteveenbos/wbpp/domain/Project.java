package nl.witteveenbos.wbpp.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import nl.witteveenbos.wbpp.util.ProjectCodeGenerator;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "projects")
@EntityListeners(AuditingEntityListener.class)
public class Project {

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
    @Column(name = "complexity_rating")
    private ComplexityRating complexityRating;

    @Enumerated(EnumType.STRING)
    @NotNull
    @Column(nullable = false)
    private Phase phase = Phase.NEW_REQUEST;

    @Enumerated(EnumType.STRING)
    @Column(name = "project_type")
    private ProjectType projectType;

    private String country;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "client_id")
    private Client client;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "lead_user_id")
    private User lead;

    @ManyToMany
    @JoinTable(
            name = "project_members",
            joinColumns = @JoinColumn(name = "project_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private List<User> teamMembers = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt DESC")
    private List<ProjectTask> tasks = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    @OrderBy("createdAt DESC")
    private List<UpdateLog> logs = new ArrayList<>();

    @OneToMany(mappedBy = "project", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<ClosureChecklistItem> closureChecklist = new ArrayList<>();

    @Column(precision = 14, scale = 2)
    private BigDecimal budget;

    @Column(name = "budget_spent", precision = 14, scale = 2)
    private BigDecimal budgetSpent = BigDecimal.ZERO;

    @CreatedDate
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @LastModifiedDate
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Column(name = "closed_at")
    private LocalDateTime closedAt;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "closed_by_id")
    private User closedBy;

    // ── Constructors ───────────────────────────────────────

    public Project() {
    }

    // ── Getters and Setters ────────────────────────────────

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Integer getCode() {
        return code;
    }

    public void setCode(Integer code) {
        this.code = code;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getShortName() {
        return shortName;
    }

    public void setShortName(String shortName) {
        this.shortName = shortName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getComplexityDescription() {
        return complexityDescription;
    }

    public void setComplexityDescription(String complexityDescription) {
        this.complexityDescription = complexityDescription;
    }

    public ComplexityRating getComplexityRating() {
        return complexityRating;
    }

    public void setComplexityRating(ComplexityRating complexityRating) {
        this.complexityRating = complexityRating;
    }

    public Phase getPhase() {
        return phase;
    }

    public void setPhase(Phase phase) {
        this.phase = phase;
    }

    public ProjectType getProjectType() {
        return projectType;
    }

    public void setProjectType(ProjectType projectType) {
        this.projectType = projectType;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public Client getClient() {
        return client;
    }

    public void setClient(Client client) {
        this.client = client;
    }

    public User getLead() {
        return lead;
    }

    public void setLead(User lead) {
        this.lead = lead;
    }

    public List<User> getTeamMembers() {
        return teamMembers;
    }

    public void setTeamMembers(List<User> teamMembers) {
        this.teamMembers = teamMembers;
    }

    public List<ProjectTask> getTasks() {
        return tasks;
    }

    public void setTasks(List<ProjectTask> tasks) {
        this.tasks = tasks;
    }

    public List<UpdateLog> getLogs() {
        return logs;
    }

    public void setLogs(List<UpdateLog> logs) {
        this.logs = logs;
    }

    public List<ClosureChecklistItem> getClosureChecklist() {
        return closureChecklist;
    }

    public void setClosureChecklist(List<ClosureChecklistItem> closureChecklist) {
        this.closureChecklist = closureChecklist;
    }

    public BigDecimal getBudget() {
        return budget;
    }

    public void setBudget(BigDecimal budget) {
        this.budget = budget;
    }

    public BigDecimal getBudgetSpent() {
        return budgetSpent;
    }

    public void setBudgetSpent(BigDecimal budgetSpent) {
        this.budgetSpent = budgetSpent;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }

    public void setUpdatedAt(LocalDateTime updatedAt) {
        this.updatedAt = updatedAt;
    }

    public LocalDateTime getClosedAt() {
        return closedAt;
    }

    public void setClosedAt(LocalDateTime closedAt) {
        this.closedAt = closedAt;
    }

    public User getClosedBy() {
        return closedBy;
    }

    public void setClosedBy(User closedBy) {
        this.closedBy = closedBy;
    }

    // ── Auto-generation ─────────────────────────────────────

    @PrePersist
    protected void generateCode() {
        if (this.code == null) {
            this.code = ProjectCodeGenerator.generateUniqueCode();
        }
    }

    // ── Convenience helpers ─────────────────────────────────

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


}
