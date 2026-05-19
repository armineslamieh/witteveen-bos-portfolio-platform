package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.*;
import nl.witteveenbos.wbpp.repository.MilestoneRepository;
import nl.witteveenbos.wbpp.repository.MilestoneTaskRepository;
import nl.witteveenbos.wbpp.repository.NotificationRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class NotificationScheduler {

    private final MilestoneTaskRepository milestoneTaskRepository;
    private final MilestoneRepository milestoneRepository;
    private final NotificationRepository notificationRepository;
    private final NotificationService notificationService;

    public NotificationScheduler(
            MilestoneTaskRepository milestoneTaskRepository,
            MilestoneRepository milestoneRepository,
            NotificationRepository notificationRepository,
            NotificationService notificationService) {
        this.milestoneTaskRepository = milestoneTaskRepository;
        this.milestoneRepository = milestoneRepository;
        this.notificationRepository = notificationRepository;
        this.notificationService = notificationService;
    }

    @Scheduled(cron = "0 0 7 * * *")
    @Transactional
    public void runDailyReminders() {
        LocalDate today = LocalDate.now();
        LocalDateTime threshold = LocalDateTime.now().minusHours(24);

        for (MilestoneTask task : milestoneTaskRepository.findByDoneFalseAndDueDateBefore(today)) {
            if (task.getAssignee() == null) {
                continue;
            }

            boolean alreadyNotified = notificationRepository.existsByRecipientIdAndTypeAndEntityTypeAndEntityIdAndCreatedAtAfter(
                    task.getAssignee().getId(),
                    NotificationType.TASK_OVERDUE,
                    "milestone_task",
                    task.getId(),
                    threshold
            );

            if (alreadyNotified) {
                continue;
            }

            String message = String.format("Task \"%s\" is overdue", task.getTitle());
            notificationService.notify(
                    List.of(task.getAssignee()),
                    null,
                    task.getMilestone().getProject(),
                    NotificationType.TASK_OVERDUE,
                    "milestone_task",
                    task.getId(),
                    message
            );
        }

        LocalDate reminderStart = today.plusDays(7);
        for (Milestone milestone : milestoneRepository.findByDueDateBetween(today, reminderStart)) {
            List<User> recipients = notificationService.getProjectMembers(milestone.getProject());
            for (User recipient : recipients) {
                boolean alreadyNotified = notificationRepository.existsByRecipientIdAndTypeAndEntityTypeAndEntityIdAndCreatedAtAfter(
                        recipient.getId(),
                        NotificationType.MILESTONE_APPROACHING,
                        "milestone",
                        milestone.getId(),
                        threshold
                );

                if (alreadyNotified) {
                    continue;
                }

                String message = String.format("Milestone \"%s\" approaching - %s", milestone.getTitle(), milestone.getDueDate());
                notificationService.notify(
                        List.of(recipient),
                        null,
                        milestone.getProject(),
                        NotificationType.MILESTONE_APPROACHING,
                        "milestone",
                        milestone.getId(),
                        message
                );
            }
        }
    }
}
