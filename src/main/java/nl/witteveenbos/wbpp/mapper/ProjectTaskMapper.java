package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.ProjectTask;
import nl.witteveenbos.wbpp.dto.response.ProjectTaskResponseDTO;

public class ProjectTaskMapper {

    public static ProjectTaskResponseDTO toDTO(ProjectTask task){
       ProjectTaskResponseDTO projectTaskResponseDTO=new ProjectTaskResponseDTO();

        projectTaskResponseDTO.setId(task.getId());
        projectTaskResponseDTO.setTitle(task.getTitle());
        projectTaskResponseDTO.setDescription(task.getDescription());
        projectTaskResponseDTO.setDone(task.getDone());
        if (task.getAssignee() != null) {
            projectTaskResponseDTO.setAssigneeId(task.getAssignee().getId());
            projectTaskResponseDTO.setAssigneeName(task.getAssignee().getFullName());
        }

        return projectTaskResponseDTO;
    }
}
