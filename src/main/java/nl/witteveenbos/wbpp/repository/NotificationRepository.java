package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.Notification;
import nl.witteveenbos.wbpp.domain.NotificationType;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface NotificationRepository extends JpaRepository<Notification, Long>, JpaSpecificationExecutor<Notification> {

    Page<Notification> findByRecipientIdOrderByCreatedAtDesc(Long recipientId, Pageable pageable);

    long countByRecipientIdAndReadFalse(Long recipientId);

    Page<Notification> findByRecipientIdAndReadFalseOrderByCreatedAtDesc(Long recipientId, Pageable pageable);

    boolean existsByRecipientIdAndTypeAndEntityTypeAndEntityIdAndCreatedAtAfter(
            Long recipientId,
            NotificationType type,
            String entityType,
            Long entityId,
            LocalDateTime createdAtAfter);

}
