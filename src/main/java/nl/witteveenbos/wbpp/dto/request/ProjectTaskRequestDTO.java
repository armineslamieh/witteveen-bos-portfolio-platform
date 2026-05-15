package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ProjectTaskRequestDTO(
        @NotNull
        Long projectId,
        String title,
        @NotNull
        @Size(max = 500)

        String description,
        Long assigneeId
) {
}
