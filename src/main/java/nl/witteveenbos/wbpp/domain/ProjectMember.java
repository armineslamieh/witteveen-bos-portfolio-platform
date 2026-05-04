package nl.witteveenbos.wbpp.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "project_members")
public class ProjectMember {

    @EmbeddedId
    private ProjectMemberId id = new ProjectMemberId();

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("projectId")
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @ManyToOne(fetch = FetchType.LAZY)
    @MapsId("userId")
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @NotNull
    @Column(name = "member_role", nullable = false, length = 30)
    private String memberRole = "TEAM_MEMBER";

    // ── Constructors ───────────────────────────────────────

    public ProjectMember() {}

    public ProjectMember(Project project, User user, String memberRole) {
        this.project    = project;
        this.user       = user;
        this.memberRole = memberRole;

        //this.id         = new ProjectMemberId(project.getId(), user.getId());
    }

    // ── Getters and Setters ────────────────────────────────

    public ProjectMemberId getId() { return id; }
    public void setId(ProjectMemberId id) { this.id = id; }

    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getMemberRole() { return memberRole; }
    public void setMemberRole(String memberRole) { this.memberRole = memberRole; }
}