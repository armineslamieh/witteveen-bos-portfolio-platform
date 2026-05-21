package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.MilestoneTask;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

public interface MilestoneTaskRepository extends JpaRepository<MilestoneTask, Long> {

    Optional<MilestoneTask> findByIdAndMilestoneIdAndMilestoneProjectId(Long id, Long milestoneId, Long projectId);

    List<MilestoneTask> findByDoneFalseAndDueDateBefore(LocalDate dueDate);
}
