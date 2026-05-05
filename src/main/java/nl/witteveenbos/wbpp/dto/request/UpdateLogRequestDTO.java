package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@Getter
@Setter
public class UpdateLogRequestDTO {

    @NotNull
    private Long projectId;
    private String content;
    private Long authorId;
}
