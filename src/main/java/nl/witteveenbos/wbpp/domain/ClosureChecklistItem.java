package nl.witteveenbos.wbpp.domain;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter
@Setter
@NoArgsConstructor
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



    // ── Business methods ───────────────────────────────────

    public boolean isChecked() {
        return checked != null && checked;
    }

    public void check() {
        this.checked = true;
    }
}
