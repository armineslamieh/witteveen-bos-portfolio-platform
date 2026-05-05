package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@Getter
@Setter
public class ProjectTaskRequestDTO {

    @NotNull
    private Long projectId;
    private String title;
    @NotNull
    @Size(max = 500)
    private String description;
    private Long assigneeId;

}
