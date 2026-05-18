package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.UserRole;
import nl.witteveenbos.wbpp.domain.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByUsername(String username);

    List<User> findByActiveTrueOrderByFullNameAsc();

    List<User> findByRoleAndActiveTrueOrderByFullNameAsc(UserRole role);

}
