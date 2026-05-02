package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.Client;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ClientRepository extends JpaRepository<Client, Long> {
}
