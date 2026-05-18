package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.Client;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ClientRepository extends JpaRepository<Client, Long> {
	List<Client> findAllByOrderByNameAsc();
}
