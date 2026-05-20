package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.Project;
import nl.witteveenbos.wbpp.domain.RequestStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface ProjectRepository extends JpaRepository<Project, Long> {

    // to prevent lazy errors
    @Query("""
                SELECT DISTINCT p
                FROM Project p
                LEFT JOIN FETCH p.client
                LEFT JOIN FETCH p.lead
                LEFT JOIN FETCH p.members m
                LEFT JOIN FETCH m.user
            """)
    List<Project> findAllProjects();

    @Query("""
                SELECT DISTINCT p
                FROM Project p
                LEFT JOIN FETCH p.client
                LEFT JOIN FETCH p.lead
                LEFT JOIN FETCH p.members m
                LEFT JOIN FETCH m.user
                WHERE p.id = :id
            """)
    Optional<Project> findProjectById(Long id);

    @Query("""
                SELECT DISTINCT p
                FROM Project p
                LEFT JOIN FETCH p.client
                LEFT JOIN FETCH p.lead
                LEFT JOIN FETCH p.members m
                LEFT JOIN FETCH m.user
                WHERE LOWER(p.name) LIKE LOWER(CONCAT('%', :name, '%'))
            """)
    List<Project> findProjectByProjectName(String name);


    @Query("""
                SELECT DISTINCT p
                FROM Project p
                LEFT JOIN FETCH p.client
                LEFT JOIN FETCH p.lead
                LEFT JOIN FETCH p.members m
                LEFT JOIN FETCH m.user
                WHERE p.code = :code
            """)
    Optional<Project> findProjectByCode(Integer code);

    @Query("""
                SELECT DISTINCT p
                FROM Project p
                LEFT JOIN FETCH p.client c
                LEFT JOIN FETCH p.lead
                LEFT JOIN FETCH p.members m
                LEFT JOIN FETCH m.user
                WHERE LOWER(c.name) LIKE LOWER(CONCAT('%', :clientName, '%'))
            """)
    List<Project> findProjectByClientName(String clientName);

    @Query("""
             SELECT DISTINCT p
             FROM Project p
             LEFT JOIN FETCH p.client
             LEFT JOIN FETCH p.lead
             LEFT JOIN FETCH p.members m
             LEFT JOIN FETCH m.user
             WHERE p.requestStatus = :requestStatus
            """)
    List<Project> findByRequestStatus(RequestStatus requestStatus);


    // add approved and rejected

}
