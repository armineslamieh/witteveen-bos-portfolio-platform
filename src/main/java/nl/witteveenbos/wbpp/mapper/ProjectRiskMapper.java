package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.ProjectRisk;
import nl.witteveenbos.wbpp.dto.response.ProjectRiskResponseDTO;


public class ProjectRiskMapper {

    public static ProjectRiskResponseDTO toDTO(ProjectRisk projectRisk) {
        ProjectRiskResponseDTO projectRiskResponseDTO = new ProjectRiskResponseDTO();
        projectRiskResponseDTO.setId(projectRisk.getId());
        projectRiskResponseDTO.setDescription(projectRisk.getDescription());
        projectRiskResponseDTO.setSeverity(projectRisk.getSeverity());

        return projectRiskResponseDTO;
    }
}
