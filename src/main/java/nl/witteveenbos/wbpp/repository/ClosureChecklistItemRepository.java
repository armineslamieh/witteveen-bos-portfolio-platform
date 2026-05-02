package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.ClosureChecklistItem;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClosureChecklistItemRepository extends JpaRepository<ClosureChecklistItem,Long> {
}
