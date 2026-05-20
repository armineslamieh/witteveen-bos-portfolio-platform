package nl.witteveenbos.wbpp.dto.response;

import nl.witteveenbos.wbpp.domain.NotificationType;

import java.time.LocalDateTime;

public record NotificationResponseDTO(
        Long id,
        NotificationType type,
        String message,
        Long projectId,
        String projectName,
        String actorName,
        String entityType,
        Long entityId,
        String excerpt,
        boolean read,
        LocalDateTime createdAt,
        String dueDate
) {
}
