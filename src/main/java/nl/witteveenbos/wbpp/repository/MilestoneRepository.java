package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.Milestone;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MilestoneRepository extends JpaRepository<Milestone, Long> {

    Optional<Milestone> findByIdAndProjectId(Long id, Long projectId);

    List<Milestone> findByDueDateBetween(LocalDate startDate, LocalDate endDate);
}
