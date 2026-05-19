package nl.witteveenbos.wbpp.dto.response;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public record MilestoneResponseDTO(
        Long id,
        Long projectId,
        String title,
        String description,
        LocalDate dueDate,
        LocalDateTime createdAt,
        List<MilestoneTaskResponseDTO> tasks
) {
}
