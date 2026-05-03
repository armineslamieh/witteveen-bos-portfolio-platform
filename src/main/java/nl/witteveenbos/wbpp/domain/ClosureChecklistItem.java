package nl.witteveenbos.wbpp.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;

@Entity
@Table(name = "closure_checklist")
public class ClosureChecklistItem {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @NotNull
    @JoinColumn(name = "project_id", nullable = false)
    private Project project;

    @Column(name = "item_key", nullable = false, length = 100)
    private String item;

    private Boolean checked = false;

    @Column(name = "checked_at")
    private java.time.LocalDateTime checkedAt;

    // ── Constructors ───────────────────────────────────────

    public ClosureChecklistItem() {}

    // ── Getters and Setters ────────────────────────────────

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Project getProject() { return project; }
    public void setProject(Project project) { this.project = project; }

    public String getItem() { return item; }
    public void setItem(String item) { this.item = item; }

    public Boolean getChecked() { return checked; }
    public void setChecked(Boolean checked) { this.checked = checked; }

    public java.time.LocalDateTime getCheckedAt() { return checkedAt; }
    public void setCheckedAt(java.time.LocalDateTime checkedAt) { this.checkedAt = checkedAt; }

    // ── Business methods ───────────────────────────────────

    public boolean isChecked() {
        return checked != null && checked;
    }

    public void check() {
        this.checked = true;
        this.checkedAt = java.time.LocalDateTime.now();
    }
}
