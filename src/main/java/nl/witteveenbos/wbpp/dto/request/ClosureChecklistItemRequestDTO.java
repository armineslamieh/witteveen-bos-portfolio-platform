package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;


@NoArgsConstructor
@Getter
@Setter
public class ClosureChecklistItemRequestDTO {
    @NotNull
    private Long projectId;
    @NotNull
    @Size(max = 100)
    private String item;
    private Boolean checked;

}
