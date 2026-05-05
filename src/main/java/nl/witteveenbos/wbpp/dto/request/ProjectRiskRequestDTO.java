package nl.witteveenbos.wbpp.dto.request;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import nl.witteveenbos.wbpp.domain.SeverityType;

@NoArgsConstructor
@Getter
@Setter
public class ProjectRiskRequestDTO {


    @NotNull
    private Long projectId;
    @NotNull
    @Size(max = 500)
    private String description;
    private SeverityType severity;
}
