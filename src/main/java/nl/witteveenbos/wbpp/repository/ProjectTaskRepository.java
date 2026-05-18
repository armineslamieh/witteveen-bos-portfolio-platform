package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.ProjectTask;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectTaskRepository extends JpaRepository<ProjectTask, Long> {
}
