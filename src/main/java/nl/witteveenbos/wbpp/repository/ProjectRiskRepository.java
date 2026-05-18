package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.ProjectRisk;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRiskRepository extends JpaRepository<ProjectRisk, Long> {

    /**
     * Count the number of risks for a specific project.
     * Used by complexity calculation to determine if project is complex.
     */
    int countByProjectId(Long projectId);
}
