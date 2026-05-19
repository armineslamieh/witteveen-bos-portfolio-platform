package nl.witteveenbos.wbpp.dto.response;

import java.time.LocalDate;

public record MilestoneTaskResponseDTO(
        Long id,
        String title,
        String description,
        Boolean done,
        Long assigneeId,
        String assigneeName,
        LocalDate dueDate
) {
}
