package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record MilestoneTaskRequestDTO(
        @NotBlank
        @Size(max = 300)
        String title,
        @Size(max = 2000)
        String description,
        Long assigneeId,
        LocalDate dueDate,
        Boolean done
) {
}
