package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.ProjectTask;
import nl.witteveenbos.wbpp.dto.response.ProjectTaskResponseDTO;

public class ProjectTaskMapper {

    public static ProjectTaskResponseDTO toDTO(ProjectTask task) {

        return new ProjectTaskResponseDTO(task.getId(), task.getTitle(), task.getDescription(), task.getDone(), task.getAssignee() != null ? task.getAssignee().getId() : null,
                task.getAssignee() != null ? task.getAssignee().getFullName() : null);
    }
}
