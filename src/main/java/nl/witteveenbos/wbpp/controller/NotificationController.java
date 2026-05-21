package nl.witteveenbos.wbpp.controller;

import nl.witteveenbos.wbpp.domain.User;
import nl.witteveenbos.wbpp.dto.response.NotificationResponseDTO;
import nl.witteveenbos.wbpp.service.NotificationService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public Page<NotificationResponseDTO> getNotifications(
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long projectId,
            @RequestParam(required = false) String range,
            @RequestParam(required = false, defaultValue = "false") boolean unread,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {

        Pageable pageable = PageRequest.of(page, size);
        return notificationService.getNotifications(getCurrentUser(), type, projectId, range, unread, pageable);
    }

    @GetMapping("/unread-count")
    public Map<String, Long> getUnreadCount() {
        return Map.of("count", notificationService.getUnreadCount(getCurrentUser()));
    }

    @PatchMapping("/{notificationId}/read")
    public Map<String, String> markRead(@PathVariable Long notificationId) {
        notificationService.markAsRead(getCurrentUser(), notificationId);
        return Map.of("status", "ok");
    }

    @PatchMapping("/read-all")
    public Map<String, String> markAllRead() {
        notificationService.markAllAsRead(getCurrentUser());
        return Map.of("status", "ok");
    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Object principal = auth.getPrincipal();
        if (principal instanceof User user) {
            return user;
        }
        throw new RuntimeException("Current user not found in security context");
    }
}
