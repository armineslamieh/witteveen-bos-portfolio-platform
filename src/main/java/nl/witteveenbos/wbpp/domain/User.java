package nl.witteveenbos.wbpp.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "users")
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotNull
    @Column(nullable = false, unique = true)
    private String username;

    @NotNull
    @Column(name = "full_name", nullable = false)
    private String fullName;

    @NotNull
    @Column(nullable = false, unique = true)
    private String email;

    @NotNull
    @Column(name = "password_hash", nullable = false)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @NotNull
    @Column(nullable = false)
    private UserRole role = UserRole.PROJECT_LEADER;

    @NotNull
    @Column(nullable = false)
    private boolean active = true;

    // Projects where this user is the lead
    @OneToMany(mappedBy = "lead", fetch = FetchType.LAZY)
    private List<Project> ledProjects = new ArrayList<>();

    // Projects where this user is a team member (via join entity)
    @OneToMany(mappedBy = "user", fetch = FetchType.LAZY)
    private List<ProjectMember> projectMemberships = new ArrayList<>();

    // ── Constructors ───────────────────────────────────────

    public User() {}

    // ── Getters and Setters ────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getFullName() { return fullName; }
    public void setFullName(String fullName) { this.fullName = fullName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPasswordHash() { return passwordHash; }
    public void setPasswordHash(String passwordHash) { this.passwordHash = passwordHash; }

    public UserRole getRole() { return role; }
    public void setRole(UserRole role) { this.role = role; }

    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }

    public List<Project> getLedProjects() { return ledProjects; }
    public void setLedProjects(List<Project> ledProjects) { this.ledProjects = ledProjects; }

    public List<ProjectMember> getProjectMemberships() { return projectMemberships; }
    public void setProjectMemberships(List<ProjectMember> projectMemberships) {
        this.projectMemberships = projectMemberships;
    }

    // ── Convenience helpers ────────────────────────────────

    /** Returns just the User objects from all memberships */
    public List<Project> getMemberProjects() {
        return projectMemberships.stream()
                .map(ProjectMember::getProject)
                .toList();
    }
}