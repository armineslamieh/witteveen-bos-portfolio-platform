package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotNull;

public record UpdateLogRequestDTO(
        @NotNull
        Long projectId,
        String content,
        Long authorId) {
}
