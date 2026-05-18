package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.UpdateLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UpdateLogRepository extends JpaRepository<UpdateLog, Long> {
}
