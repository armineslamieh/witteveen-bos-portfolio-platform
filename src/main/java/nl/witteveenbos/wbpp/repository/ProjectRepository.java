package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.OptionalInt;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    // to prevent lazy errors
    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.client LEFT JOIN FETCH p.lead")
    List<Project> findAllProjects();

    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.client LEFT JOIN FETCH p.lead WHERE p.id = :id")
    Optional<Project> findProjectById(Long id);

    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.client LEFT JOIN FETCH p.lead WHERE p.code = :code")
    Optional<Project>findProjectByCode(Integer code);

    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.client LEFT JOIN FETCH p.lead WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))")
    List<Project>findProjectByClientName(String clientName);

    @Query("SELECT p FROM Project p LEFT JOIN FETCH p.client c LEFT JOIN FETCH p.lead WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', :clientName, '%'))")
    List<Project>findProjectByName(String name);
}
