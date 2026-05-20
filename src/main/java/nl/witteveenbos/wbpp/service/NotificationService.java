package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.*;
import nl.witteveenbos.wbpp.dto.response.NotificationResponseDTO;
import nl.witteveenbos.wbpp.repository.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    private static final Pattern MENTION_PATTERN = Pattern.compile("@([A-Za-z0-9._-]+)");

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final UpdateLogRepository updateLogRepository;
    private final MilestoneTaskRepository milestoneTaskRepository;
    private final MilestoneRepository milestoneRepository;

    public NotificationService(
            NotificationRepository notificationRepository,
            UserRepository userRepository,
            ProjectRepository projectRepository,
            UpdateLogRepository updateLogRepository,
            MilestoneTaskRepository milestoneTaskRepository,
            MilestoneRepository milestoneRepository) {
        this.notificationRepository = notificationRepository;
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.updateLogRepository = updateLogRepository;
        this.milestoneTaskRepository = milestoneTaskRepository;
        this.milestoneRepository = milestoneRepository;
    }

    @Transactional
    public void notify(List<User> recipients, User actor, Project project, NotificationType type, String entityType, Long entityId, String message) {
        if (project == null || recipients == null || recipients.isEmpty()) {
            return;
        }

        Set<Long> seenRecipientIds = new LinkedHashSet<>();
        List<Notification> notifications = new ArrayList<>();

        for (User recipient : recipients) {
            if (recipient == null) {
                continue;
            }
            if (actor != null && recipient.getId().equals(actor.getId())) {
                continue;
            }
            if (!seenRecipientIds.add(recipient.getId())) {
                continue;
            }

            Notification notification = new Notification();
            notification.setRecipient(recipient);
            notification.setActor(actor);
            notification.setProject(project);
            notification.setType(type);
            notification.setEntityType(entityType);
            notification.setEntityId(entityId);
            notification.setMessage(message);
            notifications.add(notification);
        }

        if (!notifications.isEmpty()) {
            notificationRepository.saveAll(notifications);
        }
    }

    @Transactional(readOnly = true)
    public Page<NotificationResponseDTO> getNotifications(
            User recipient,
            String typeFilter,
            Long projectId,
            String range,
            boolean unreadOnly,
            Pageable pageable) {

        List<NotificationType> types = parseTypes(typeFilter);
        LocalDateTime fromDate = parseRange(range);

        Specification<Notification> specification = (root, query, criteriaBuilder) -> {
            List<Predicate> predicates = new ArrayList<>();
            predicates.add(criteriaBuilder.equal(root.get("recipient").get("id"), recipient.getId()));

            if (types != null && !types.isEmpty()) {
                predicates.add(root.get("type").in(types));
            }
            if (projectId != null) {
                predicates.add(criteriaBuilder.equal(root.get("project").get("id"), projectId));
            }
            if (fromDate != null) {
                predicates.add(criteriaBuilder.greaterThanOrEqualTo(root.get("createdAt"), fromDate));
            }
            if (unreadOnly) {
                predicates.add(criteriaBuilder.isFalse(root.get("read")));
            }

            return criteriaBuilder.and(predicates.toArray(new Predicate[0]));
        };

        Page<Notification> page = notificationRepository.findAll(specification, pageable);

        return page.map(this::toDto);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(User recipient) {
        return notificationRepository.countByRecipientIdAndReadFalse(recipient.getId());
    }

    @Transactional
    public void markAsRead(User recipient, Long notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getRecipient().getId().equals(recipient.getId())) {
            throw new AccessDeniedException("Cannot modify another user's notifications");
        }

        notification.setRead(true);
        notificationRepository.save(notification);
    }

    @Transactional
    public void markAllAsRead(User recipient) {
        List<Notification> unreadNotifications = notificationRepository.findByRecipientIdAndReadFalseOrderByCreatedAtDesc(
                recipient.getId(),
                Pageable.unpaged()
        ).getContent();

        if (unreadNotifications.isEmpty()) {
            return;
        }

        unreadNotifications.forEach(notification -> notification.setRead(true));
        notificationRepository.saveAll(unreadNotifications);
    }

    @Transactional(readOnly = true)
    public List<User> getProjectMembers(Project project) {
        return project.getMembers().stream()
                .map(ProjectMember::getUser)
                .filter(user -> user != null)
                .distinct()
                .toList();
    }

    @Transactional(readOnly = true)
    public List<User> getProjectLeaders(Project project) {
        return project.getMembers().stream()
                .filter(member -> member.getMemberRole() != null)
                .filter(member -> {
                    String role = member.getMemberRole();
                    return UserRole.PROJECT_LEADER.name().equals(role) || UserRole.DEPARTMENT_LEADER.name().equals(role);
                })
                .map(ProjectMember::getUser)
                .filter(user -> user != null)
                .distinct()
                .toList();
    }

    @Transactional(readOnly = true)
    public List<User> getProjectDepartmentLeaders(Project project) {
        return project.getMembers().stream()
                .filter(member -> UserRole.DEPARTMENT_LEADER.name().equals(member.getMemberRole()))
                .map(ProjectMember::getUser)
                .filter(user -> user != null)
                .distinct()
                .toList();
    }

    @Transactional(readOnly = true)
    public List<User> getProjectLeads(Project project) {
        return project.getMembers().stream()
                .filter(member -> UserRole.PROJECT_LEADER.name().equals(member.getMemberRole()))
                .map(ProjectMember::getUser)
                .filter(user -> user != null)
                .distinct()
                .toList();
    }

    @Transactional(readOnly = true)
    public List<User> getProjectTeamMembers(Project project) {
        return getProjectMembers(project);
    }

    @Transactional(readOnly = true)
    public List<User> findUsersByMentions(Project project, String content) {
        if (content == null || content.isBlank()) {
            return List.of();
        }

        Set<String> usernames = new LinkedHashSet<>();
        Matcher matcher = MENTION_PATTERN.matcher(content);
        while (matcher.find()) {
            usernames.add(matcher.group(1));
        }

        if (usernames.isEmpty()) {
            return List.of();
        }

        Set<Long> projectMemberIds = project.getMembers().stream()
                .map(ProjectMember::getUser)
                .filter(user -> user != null)
                .map(User::getId)
                .collect(Collectors.toSet());

        List<User> users = new ArrayList<>();
        for (String username : usernames) {
            Optional<User> user = userRepository.findByUsername(username);
            user.filter(value -> projectMemberIds.contains(value.getId())).ifPresent(users::add);
        }
        return users;
    }

    @Transactional(readOnly = true)
    public NotificationResponseDTO toDto(Notification notification) {
        String actorName = notification.getActor() != null ? notification.getActor().getFullName() : null;
        String excerpt = resolveExcerpt(notification);
        String dueDate = resolveDueDate(notification);

        return new NotificationResponseDTO(
                notification.getId(),
                notification.getType(),
                notification.getMessage(),
                notification.getProject().getId(),
                notification.getProject().getName(),
                actorName,
                notification.getEntityType(),
                notification.getEntityId(),
                excerpt,
                notification.isRead(),
                notification.getCreatedAt(),
                dueDate
        );
    }

    private List<NotificationType> parseTypes(String typeFilter) {
        if (typeFilter == null || typeFilter.isBlank()) {
            return null;
        }

        List<NotificationType> types = new ArrayList<>();
        for (String rawType : typeFilter.split(",")) {
            String candidate = rawType.trim();
            if (!candidate.isEmpty()) {
                types.add(NotificationType.valueOf(candidate.toUpperCase(Locale.ROOT)));
            }
        }
        return types.isEmpty() ? null : types;
    }

    private LocalDateTime parseRange(String range) {
        if (range == null || range.isBlank()) {
            return null;
        }

        LocalDate now = LocalDate.now();
        return switch (range.toUpperCase(Locale.ROOT)) {
            case "WEEK" -> now.minusWeeks(1).atStartOfDay();
            case "TWO_WEEKS" -> now.minusWeeks(2).atStartOfDay();
            case "MONTH" -> now.minusMonths(1).atStartOfDay();
            default -> null;
        };
    }

    private String resolveExcerpt(Notification notification) {
        if (notification.getEntityType() == null || notification.getEntityId() == null) {
            return null;
        }

        if ("log".equalsIgnoreCase(notification.getEntityType())) {
            return updateLogRepository.findById(notification.getEntityId())
                    .map(updateLog -> shorten(updateLog.getContent()))
                    .orElse(null);
        }

        return null;
    }

    private String resolveDueDate(Notification notification) {
        if (notification.getEntityType() == null || notification.getEntityId() == null) {
            return null;
        }

        if ("milestone_task".equalsIgnoreCase(notification.getEntityType())) {
            return milestoneTaskRepository.findById(notification.getEntityId())
                    .map(task -> task.getDueDate() != null ? task.getDueDate().toString() : null)
                    .orElse(null);
        }

        if ("milestone".equalsIgnoreCase(notification.getEntityType())) {
            return milestoneRepository.findById(notification.getEntityId())
                    .map(milestone -> milestone.getDueDate() != null ? milestone.getDueDate().toString() : null)
                    .orElse(null);
        }

        return null;
    }

    private String shorten(String value) {
        if (value == null) {
            return null;
        }
        String cleaned = value.trim();
        if (cleaned.length() <= 120) {
            return cleaned;
        }
        return cleaned.substring(0, 117) + "...";
    }
}
