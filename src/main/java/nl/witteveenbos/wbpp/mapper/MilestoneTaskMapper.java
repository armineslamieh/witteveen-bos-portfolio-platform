package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.MilestoneTask;
import nl.witteveenbos.wbpp.dto.response.MilestoneTaskResponseDTO;

public class MilestoneTaskMapper {

    public static MilestoneTaskResponseDTO toDTO(MilestoneTask task) {
        return new MilestoneTaskResponseDTO(
                task.getId(),
                task.getTitle(),
                task.getDescription(),
                task.getDone(),
                task.getAssignee() != null ? task.getAssignee().getId() : null,
                task.getAssignee() != null ? task.getAssignee().getFullName() : null,
                task.getDueDate()
        );
    }
}
