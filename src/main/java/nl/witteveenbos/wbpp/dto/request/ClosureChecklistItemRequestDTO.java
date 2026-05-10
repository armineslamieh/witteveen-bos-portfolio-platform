package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record ClosureChecklistItemRequestDTO(
        @NotNull
        Long projectId,

        @NotNull
        @Size(max = 100)
        String item,
        Boolean checked
) {
}
