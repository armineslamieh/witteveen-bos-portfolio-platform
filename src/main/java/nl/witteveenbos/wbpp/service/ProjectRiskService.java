package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.Project;
import nl.witteveenbos.wbpp.domain.ProjectRisk;
import nl.witteveenbos.wbpp.domain.User;
import nl.witteveenbos.wbpp.domain.NotificationType;
import nl.witteveenbos.wbpp.dto.request.ProjectRiskRequestDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectRiskResponseDTO;
import nl.witteveenbos.wbpp.mapper.ProjectRiskMapper;
import nl.witteveenbos.wbpp.repository.ProjectRepository;
import nl.witteveenbos.wbpp.repository.ProjectRiskRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Service for managing project risks.
 * 
 * Automatically triggers complexity recalculation when risks change.
 */
@Service
public class ProjectRiskService {

    private final ProjectRiskRepository projectRiskRepository;
    private final ProjectRepository projectRepository;
    private final ComplexityService complexityService;
    private final NotificationService notificationService;

    public ProjectRiskService(
            ProjectRiskRepository projectRiskRepository,
            ProjectRepository projectRepository,
            ComplexityService complexityService,
            NotificationService notificationService) {
        this.projectRiskRepository = projectRiskRepository;
        this.projectRepository = projectRepository;
        this.complexityService = complexityService;
        this.notificationService = notificationService;
    }

    /**
     * Add a risk to a project.
     * Automatically triggers complexity recalculation.
     */
    @Transactional
    public ProjectRiskResponseDTO addRisk(Long projectId, ProjectRisk risk) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        risk.setProject(project);
        project.addRisk(risk);
        projectRepository.save(project);

        // After adding risk, recalculate complexity based on new count
        complexityService.recalculate(projectId);

        notificationService.notify(
            notificationService.getProjectLeaders(project),
            getCurrentUser(),
            project,
            NotificationType.RISK_ADDED,
            "risk",
            risk.getId(),
            "A new risk was added to " + project.getName()
        );

        return ProjectRiskMapper.toDTO(risk);
    }

    /**
     * Add a risk via DTO (backward compatible with existing API).
     */
    @Transactional
    public ProjectRiskResponseDTO addRiskToProject(ProjectRiskRequestDTO projectRiskRequestDTO) {
        Project project = projectRepository.findById(projectRiskRequestDTO.projectId())
                .orElseThrow(() -> new RuntimeException("Project not found"));

        ProjectRisk projectRisk = new ProjectRisk();
        projectRisk.setDescription(projectRiskRequestDTO.description());
        projectRisk.setSeverity(projectRiskRequestDTO.severity());
        project.addRisk(projectRisk);
        projectRepository.save(project);

        // After adding risk, recalculate complexity based on new count
        complexityService.recalculate(projectRiskRequestDTO.projectId());

        notificationService.notify(
            notificationService.getProjectLeaders(project),
            getCurrentUser(),
            project,
            NotificationType.RISK_ADDED,
            "risk",
            projectRisk.getId(),
            "A new risk was added to " + project.getName()
        );

        ProjectRisk savedRisk = project.getProjectRisksList().get(project.getProjectRisksList().size() - 1);
        return ProjectRiskMapper.toDTO(savedRisk);
    }

    /**
     * Delete a risk from a project.
     * Automatically triggers complexity recalculation.
     */
    @Transactional
    public void deleteRisk(Long projectId, Long riskId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        boolean removed = project.getProjectRisksList().removeIf(r -> r.getId().equals(riskId));

        if (!removed) {
            throw new RuntimeException("Risk not found in project");
        }

        projectRepository.save(project);

        // After removing risk, recalculate complexity based on new count
        complexityService.recalculate(projectId);
    }

    private User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        Object principal = authentication.getPrincipal();
        if (principal instanceof User user) {
            return user;
        }
        throw new RuntimeException("Current user not found in security context");
    }
}
