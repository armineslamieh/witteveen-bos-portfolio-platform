package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.Project;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProjectRepository extends JpaRepository<Project, Long> {
}
