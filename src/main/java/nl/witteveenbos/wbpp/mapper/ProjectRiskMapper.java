package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.ProjectRisk;
import nl.witteveenbos.wbpp.dto.response.ProjectRiskResponseDTO;


public class ProjectRiskMapper {

    public static ProjectRiskResponseDTO toDTO(ProjectRisk projectRisk) {
        return new ProjectRiskResponseDTO(projectRisk.getId(), projectRisk.getDescription(), projectRisk.getSeverity());
    }
}
