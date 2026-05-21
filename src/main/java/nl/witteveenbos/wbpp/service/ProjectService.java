package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.*;
import nl.witteveenbos.wbpp.dto.request.*;
import nl.witteveenbos.wbpp.dto.response.ProjectApprovedResponseDTO;
import nl.witteveenbos.wbpp.dto.response.MilestoneResponseDTO;
import nl.witteveenbos.wbpp.dto.response.MilestoneTaskResponseDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectDocumentResponseDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectRiskResponseDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectTaskResponseDTO;
import nl.witteveenbos.wbpp.dto.response.UpdateLogResponseDTO;
import nl.witteveenbos.wbpp.mapper.MilestoneMapper;
import nl.witteveenbos.wbpp.mapper.MilestoneTaskMapper;
import nl.witteveenbos.wbpp.mapper.ProjectMapper;
import nl.witteveenbos.wbpp.mapper.ProjectRiskMapper;
import nl.witteveenbos.wbpp.mapper.ProjectTaskMapper;
import nl.witteveenbos.wbpp.mapper.UpdateLogMapper;
import nl.witteveenbos.wbpp.repository.ClientRepository;
import nl.witteveenbos.wbpp.repository.MilestoneRepository;
import nl.witteveenbos.wbpp.repository.MilestoneTaskRepository;
import nl.witteveenbos.wbpp.repository.ProjectDocumentRepository;
import nl.witteveenbos.wbpp.repository.ProjectRepository;
import nl.witteveenbos.wbpp.repository.UserRepository;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Service
public class ProjectService {
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final MilestoneRepository milestoneRepository;
    private final MilestoneTaskRepository milestoneTaskRepository;
    private final ProjectDocumentRepository projectDocumentRepository;
    private final NotificationService notificationService;


    public ProjectService(ProjectRepository projectRepository, UserRepository userRepository, ClientRepository clientRepository, MilestoneRepository milestoneRepository, MilestoneTaskRepository milestoneTaskRepository, ProjectDocumentRepository projectDocumentRepository, NotificationService notificationService) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.clientRepository = clientRepository;
        this.milestoneRepository = milestoneRepository;
        this.milestoneTaskRepository = milestoneTaskRepository;
        this.projectDocumentRepository = projectDocumentRepository;
        this.notificationService = notificationService;
    }

    @Transactional
    public ProjectApprovedResponseDTO createProjectRequest(ProjectCreateRequestDTO projectCreateRequestDTO) {
        Project project = new Project();
        project.setName(projectCreateRequestDTO.name());
        project.setShortName(projectCreateRequestDTO.shortName());
        project.setDescription(projectCreateRequestDTO.description());
        project.setPhase(Phase.NEW_REQUEST);
        project.setComplex(projectCreateRequestDTO.isComplex());
        if (projectCreateRequestDTO.isComplex()) {
            project.setComplexityRating(projectCreateRequestDTO.complexityRating());
            project.setComplexityDescription(projectCreateRequestDTO.complexityDescription());
        }
        project.setCountry(projectCreateRequestDTO.country());
        project.setBudget(projectCreateRequestDTO.budget());
        project.setBudgetSpent(projectCreateRequestDTO.budgetSpent() != null ? projectCreateRequestDTO.budgetSpent() : BigDecimal.ZERO);

        Client client = findClientById(projectCreateRequestDTO.clientId());
        project.setClient(client);

        User lead = findUserById(projectCreateRequestDTO.leadUserId());
        project.setLead(lead);
        project.addMember(lead, UserRole.PROJECT_LEADER);

        if (projectCreateRequestDTO.memberIds() != null && !projectCreateRequestDTO.memberIds().isEmpty()) {
            for (Long userId : projectCreateRequestDTO.memberIds()) {
                User user = findUserById(userId);
                if (!user.getId().equals(lead.getId())) {
                    project.addMember(user, UserRole.TEAM_MEMBER);
                }
            }
        }

        project.setRequestStatus(RequestStatus.PENDING);

        return ProjectMapper.toDTO(projectRepository.save(project));
    }

    public ProjectApprovedResponseDTO approveProject(Long projectId) {
        Project project = findProjectById(projectId);
        project.setRequestStatus(RequestStatus.APPROVED);
        project.advancePhase();
        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }

    public ProjectApprovedResponseDTO rejectProject(Long projectId) {
        Project project = findProjectById(projectId);
        project.setRequestStatus(RequestStatus.REJECTED);
        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }

    public List<ProjectApprovedResponseDTO> getPendingProjects() {
        return projectRepository.findByRequestStatus(RequestStatus.PENDING)
                .stream().map(ProjectMapper::toDTO).toList();
    }

    @Transactional
    public ProjectApprovedResponseDTO updateProjectCreationDetails(Long projectId, ProjectCreationWorkspaceRequestDTO requestDTO) {
        Project project = findProjectById(projectId);
        if (project.getPhase() != Phase.NEW_REQUEST) {
            throw new AccessDeniedException("Project creation details can only be edited during the new request phase");
        }

        // Allow edit if current user is project lead, a project member, or has a manager/leader role
        User currentUser = getCurrentUser();
        boolean isLead = project.getLead() != null && project.getLead().getId().equals(currentUser.getId());
        boolean isMember = findProjectMember(project, currentUser.getId()) != null;
        boolean hasManagerRole = currentUser.getRole() == UserRole.PROJECT_MANAGER || currentUser.getRole() == UserRole.PROJECT_LEADER || currentUser.getRole() == UserRole.DEPARTMENT_LEADER;

        if (!(isLead || isMember || hasManagerRole)) {
            throw new AccessDeniedException("Only project lead, members or managers can edit creation details");
        }

        project.setName(requestDTO.name());
        project.setShortName(requestDTO.shortName());
        project.setCountry(requestDTO.country());

        Client client = project.getClient();
        if (client == null) {
            throw new RuntimeException("Client not found for project");
        }

        client.setName(requestDTO.clientName());
        client.setEmail(requestDTO.clientEmail());
        client.setPhone(requestDTO.clientPhone());
        clientRepository.save(client);

        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }

    @Transactional(readOnly = true)
    public List<ProjectDocumentResponseDTO> getProjectDocuments(Long projectId) {
        findProjectById(projectId);
        return projectDocumentRepository.findByProjectIdOrderByIdDesc(projectId).stream()
                .map(document -> new ProjectDocumentResponseDTO(document.getId(), document.getFileName(), document.getUrl()))
                .toList();
    }

    @Transactional
    public ProjectDocumentResponseDTO addProjectDocument(Long projectId, ProjectDocumentRequestDTO requestDTO) {
        Project project = findProjectById(projectId);
        if (project.getPhase() != Phase.NEW_REQUEST) {
            throw new AccessDeniedException("Reference URLs can only be added during the new request phase");
        }

        // Allow add if current user is project lead, a project member, or has a manager/leader role
        User currentUser = getCurrentUser();
        boolean isLead = project.getLead() != null && project.getLead().getId().equals(currentUser.getId());
        boolean isMember = findProjectMember(project, currentUser.getId()) != null;
        boolean hasManagerRole = currentUser.getRole() == UserRole.PROJECT_MANAGER || currentUser.getRole() == UserRole.PROJECT_LEADER || currentUser.getRole() == UserRole.DEPARTMENT_LEADER;

        if (!(isLead || isMember || hasManagerRole)) {
            throw new AccessDeniedException("Only project lead, members or managers can add reference URLs");
        }

        if (requestDTO.url() == null || requestDTO.url().isBlank()) {
            throw new RuntimeException("URL is required");
        }

        ProjectDocument document = new ProjectDocument();
        document.setProject(project);
        document.setFileName(requestDTO.fileName() == null || requestDTO.fileName().isBlank() ? "Reference URL" : requestDTO.fileName());
        document.setUrl(requestDTO.url().trim());
        document.setUploadedBy(getCurrentUser());

        ProjectDocument saved = projectDocumentRepository.save(document);
        return new ProjectDocumentResponseDTO(saved.getId(), saved.getFileName(), saved.getUrl());
    }


    public ProjectApprovedResponseDTO createProject(ProjectApprovedRequestDTO projectRequestDTO) {
        Project project = ProjectMapper.toEntity(projectRequestDTO);

        Client client = findClientById(projectRequestDTO.clientId());
        project.setClient(client);


        User lead = findUserById(projectRequestDTO.leadUserId());
        project.setLead(lead);
        project.addMember(lead, UserRole.PROJECT_LEADER);

        if (projectRequestDTO.isComplex()) {
            project.setComplexityRating(projectRequestDTO.complexityRating());
            project.setComplexityDescription(projectRequestDTO.complexityDescription());
        }

        if (projectRequestDTO.memberIds() != null && !projectRequestDTO.memberIds().isEmpty()) {
            for (Long userId : projectRequestDTO.memberIds()) {
                User user = findUserById(userId);

                if (!user.getId().equals(lead.getId())) {
                    project.addMember(user, UserRole.TEAM_MEMBER);
                }
            }
        }
        Project saved = projectRepository.save(project);

        return ProjectMapper.toDTO(saved);
    }

    public List<ProjectApprovedResponseDTO> getAllProjects() {
        return projectRepository.findAllProjects().stream().map(ProjectMapper::toDTO).toList();
    }

    public ProjectApprovedResponseDTO getProjectById(Long id) {
        return ProjectMapper.toDTO(findProjectById(id));
    }


    public List<ProjectApprovedResponseDTO> getProjectByName(String name) {
        return projectRepository.findProjectByProjectName(name).stream().map(ProjectMapper::toDTO).toList();

    }

    public ProjectApprovedResponseDTO getProjectByCode(Integer code) {
        Project project = projectRepository.findProjectByCode(code).orElseThrow(() -> new RuntimeException("Project not found"));
        return ProjectMapper.toDTO(project);
    }


    public List<ProjectApprovedResponseDTO> getProjectByClientName(String clientName) {
        return projectRepository.findProjectByClientName(clientName).stream().map(ProjectMapper::toDTO).toList();
    }

    public void deleteProjectById(Long id) {
        Project project = findProjectById(id);
        projectRepository.delete(project);
    }


    public void removeUserFromProject(Long projectId, Long userId) {
        Project project = findProjectById(projectId);
        requireProjectManagementAccess(project);
        User user = findUserById(userId);

        if (project.getLead() != null && project.getLead().getId().equals(userId)) {
            throw new RuntimeException("Cannot remove the project lead from members");
        }

        boolean removed = project.getMembers().removeIf(member -> member.getUser() != null && member.getUser().getId().equals(user.getId()));

        if (!removed) {
            throw new RuntimeException("User is not a member of this project");
        }

        projectRepository.save(project);

        notificationService.notify(
                List.of(user),
                getCurrentUser(),
                project,
                NotificationType.MEMBER_REMOVED,
                "member",
                user.getId(),
                user.getFullName() + " was removed from " + project.getName()
        );
    }


    public void addTeamMember(Long projectId, Long userId) {
        Project project = findProjectById(projectId);
        requireProjectManagementAccess(project);
        User user = findUserById(userId);

        boolean alreadyMember = project.getMembers().stream()
                .anyMatch(m -> m.getUser() != null && m.getUser().getId().equals(userId));

        if (alreadyMember) {
            throw new RuntimeException("User is already a member of this project");
        }

        project.addMember(user, UserRole.TEAM_MEMBER);
        projectRepository.save(project);

        notificationService.notify(
                List.of(user),
                getCurrentUser(),
                project,
                NotificationType.MEMBER_ADDED,
                "member",
                user.getId(),
                user.getFullName() + " was added to " + project.getName()
        );

    }

    @Transactional
    public ProjectApprovedResponseDTO updateMemberRole(Long projectId, Long userId, ProjectMemberRoleRequestDTO requestDTO) {
        Project project = findProjectById(projectId);
        requireProjectManagementAccess(project);

        ProjectMember member = findProjectMember(project, userId);
        if (member == null) {
            throw new RuntimeException("User is not a member of this project");
        }

        User targetUser = member.getUser();
        if (targetUser == null) {
            throw new RuntimeException("User not found");
        }

        if (project.getLead() != null && project.getLead().getId().equals(targetUser.getId()) && requestDTO.memberRole() != UserRole.PROJECT_LEADER) {
            throw new AccessDeniedException("The current project lead must keep the PROJECT_LEADER role");
        }

        if (requestDTO.memberRole() == UserRole.PROJECT_LEADER) {
            ProjectMember currentLeadMember = project.getMembers().stream()
                    .filter(existing -> existing.getMemberRole() != null && existing.getMemberRole().equals(UserRole.PROJECT_LEADER.name()))
                    .findFirst()
                    .orElse(null);

            if (currentLeadMember != null && !currentLeadMember.getUser().getId().equals(targetUser.getId())) {
                currentLeadMember.setMemberRole(UserRole.TEAM_MEMBER.name());
            }

            project.setLead(targetUser);
        }

        member.setMemberRole(requestDTO.memberRole().name());
        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }


    public ProjectTaskResponseDTO addTaskToProject(ProjectTaskRequestDTO projectTaskRequestDTO) {
        Project project = findProjectById(projectTaskRequestDTO.projectId());
        requireProjectManagementAccess(project);
        User assignee = resolveProjectMember(project, projectTaskRequestDTO.assigneeId(), true);

        ProjectTask task = new ProjectTask();
        task.setTitle(projectTaskRequestDTO.title());
        task.setDescription(projectTaskRequestDTO.description());
        task.setProject(project);
        task.setAssignee(assignee);

        project.addTask(task);
        Project saved = projectRepository.save(project);

        ProjectTask savedTask = saved.getTasks().get(saved.getTasks().size() - 1);

        if (assignee != null) {
            notificationService.notify(
                    List.of(assignee),
                    getCurrentUser(),
                    project,
                    NotificationType.TASK_ASSIGNED,
                    "task",
                    savedTask.getId(),
                    "You were assigned the task \"" + savedTask.getTitle() + "\""
            );
        }

        return ProjectTaskMapper.toDTO(savedTask);
    }


    public ProjectRiskResponseDTO addRiskToProject(ProjectRiskRequestDTO projectRiskRequestDTO) {
        Project project = findProjectById(projectRiskRequestDTO.projectId());
        requireProjectManagementAccess(project);

        ProjectRisk projectRisk = new ProjectRisk();
        projectRisk.setDescription(projectRiskRequestDTO.description());
        projectRisk.setSeverity(projectRiskRequestDTO.severity());
        project.addRisk(projectRisk);
        Project saved = projectRepository.save(project);

        ProjectRisk savedRisk = saved.getProjectRisksList().get(saved.getProjectRisksList().size() - 1);

        notificationService.notify(
                notificationService.getProjectLeaders(saved),
                getCurrentUser(),
                saved,
                NotificationType.RISK_ADDED,
                "risk",
                savedRisk.getId(),
                "A new risk was added to " + saved.getName()
        );

        return ProjectRiskMapper.toDTO(savedRisk);


    }

    public ProjectApprovedResponseDTO updateBudgetOfProject(Long id, BigDecimal spent) {
        Project project = findProjectById(id);
        project.setBudget(spent);
        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }

    public ProjectTaskResponseDTO toggleTask(Long projectId, Long taskId) {
        Project project = findProjectById(projectId);
        requireProjectMember(project);
        ProjectTask task = project.getTasks().stream().filter(t -> t.getId().equals(taskId)).findFirst().orElseThrow(() -> new RuntimeException("Task not found"));
        boolean wasDone = task.isDone();
        task.toggle();

        projectRepository.save(project);

        if (!wasDone && task.isDone()) {
            notificationService.notify(
                    notificationService.getProjectLeaders(project),
                    getCurrentUser(),
                    project,
                    NotificationType.TASK_COMPLETED,
                    "task",
                    task.getId(),
                    "Task \"" + task.getTitle() + "\" was completed"
            );
        }

        return ProjectTaskMapper.toDTO(task);

    }


    public UpdateLogResponseDTO addLogToProject(UpdateLogRequestDTO updateLogRequestDTO) {
        Project project = findProjectById(updateLogRequestDTO.projectId());
        requireProjectMember(project);
        User user = getCurrentUser();


        UpdateLog newLog = new UpdateLog();
        if (user == null) {
            user = getCurrentUser();
        }
        newLog.setAuthor(user);
        newLog.setProject(project);
        newLog.setContent(updateLogRequestDTO.content());
        project.getLogs().add(newLog);
        Project saved = projectRepository.save(project);

        UpdateLog savedLog = saved.getLogs().get(saved.getLogs().size() - 1);

        notificationService.notify(
                notificationService.getProjectMembers(saved),
                user,
                saved,
                NotificationType.LOG_ADDED,
                "log",
                savedLog.getId(),
                user.getFullName() + " added a new entry to the log on " + saved.getName()
        );

        for (User mentionedUser : notificationService.findUsersByMentions(saved, updateLogRequestDTO.content())) {
            notificationService.notify(
                    List.of(mentionedUser),
                    user,
                    saved,
                    NotificationType.MENTION,
                    "log",
                    savedLog.getId(),
                    mentionedUser.getFullName() + " was mentioned in " + saved.getName()
            );
        }

        return UpdateLogMapper.toDTO(savedLog);

    }


    public ProjectApprovedResponseDTO checkItemOfProject(ClosureChecklistItemRequestDTO closureChecklistItemRequestDTO) {
        Project project = findProjectById(closureChecklistItemRequestDTO.projectId());

        ClosureChecklistItem item = project.getClosureChecklist().stream().filter(i -> i.getItem().equals(closureChecklistItemRequestDTO.item())).findFirst().orElseThrow(() -> new RuntimeException("Checklist item not found "));
        item.check();
        Project saved = projectRepository.save(project);

        return ProjectMapper.toDTO(saved);
    }

    @Transactional
    public MilestoneResponseDTO createMilestone(Long projectId, MilestoneRequestDTO milestoneRequestDTO) {
        Project project = findProjectById(projectId);
        requireProjectManagementAccess(project);

        Milestone milestone = new Milestone();
        milestone.setTitle(milestoneRequestDTO.title());
        milestone.setDescription(milestoneRequestDTO.description());
        milestone.setDueDate(milestoneRequestDTO.dueDate());
        project.addMilestone(milestone);

        projectRepository.save(project);
        return MilestoneMapper.toDTO(milestone);
    }

    @Transactional(readOnly = true)
    public List<MilestoneResponseDTO> getMilestonesByProject(Long projectId) {
        Project project = findProjectById(projectId);
        requireProjectMember(project);

        return project.getMilestones().stream()
                .map(MilestoneMapper::toDTO)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<MilestoneTaskResponseDTO> getMilestoneTasks(Long projectId, Long milestoneId) {
        Project project = findProjectById(projectId);
        requireProjectMember(project);

        Milestone milestone = project.getMilestones().stream()
                .filter(item -> item.getId().equals(milestoneId))
                .findFirst()
                .orElseThrow(() -> new RuntimeException("Milestone not found"));

        return milestone.getTasks().stream()
                .map(MilestoneTaskMapper::toDTO)
                .toList();
    }

    @Transactional
    public MilestoneResponseDTO updateMilestone(Long projectId, Long milestoneId, MilestoneRequestDTO milestoneRequestDTO) {
        Milestone milestone = milestoneRepository.findByIdAndProjectId(milestoneId, projectId)
                .orElseThrow(() -> new RuntimeException("Milestone not found"));
        requireProjectManagementAccess(milestone.getProject());

        milestone.setTitle(milestoneRequestDTO.title());
        milestone.setDescription(milestoneRequestDTO.description());
        milestone.setDueDate(milestoneRequestDTO.dueDate());

        Milestone saved = milestoneRepository.save(milestone);
        return MilestoneMapper.toDTO(saved);
    }

    @Transactional
    public MilestoneTaskResponseDTO createMilestoneTask(Long projectId, Long milestoneId, MilestoneTaskRequestDTO taskRequestDTO) {
        Milestone milestone = milestoneRepository.findByIdAndProjectId(milestoneId, projectId)
                .orElseThrow(() -> new RuntimeException("Milestone not found"));
        requireProjectManagementAccess(milestone.getProject());

        MilestoneTask task = new MilestoneTask();
        task.setTitle(taskRequestDTO.title());
        task.setDescription(taskRequestDTO.description());
        task.setDueDate(taskRequestDTO.dueDate());
        task.setDone(taskRequestDTO.done() != null ? taskRequestDTO.done() : Boolean.FALSE);
        task.setAssignee(resolveProjectMember(milestone.getProject(), taskRequestDTO.assigneeId(), true));

        milestone.addTask(task);
        Milestone savedMilestone = milestoneRepository.save(milestone);

        if (task.getAssignee() != null) {
            notificationService.notify(
                    List.of(task.getAssignee()),
                    getCurrentUser(),
                    savedMilestone.getProject(),
                    NotificationType.TASK_ASSIGNED,
                    "milestone_task",
                    task.getId(),
                    "You were assigned the task \"" + task.getTitle() + "\""
            );
        }

        return MilestoneTaskMapper.toDTO(task);
    }

    @Transactional
    public MilestoneTaskResponseDTO updateMilestoneTask(Long projectId, Long milestoneId, Long taskId, MilestoneTaskRequestDTO taskRequestDTO) {
        MilestoneTask task = milestoneTaskRepository.findByIdAndMilestoneIdAndMilestoneProjectId(taskId, milestoneId, projectId)
                .orElseThrow(() -> new RuntimeException("Milestone task not found"));
        requireProjectManagementAccess(task.getMilestone().getProject());

        boolean wasDone = task.isDone();
        User previousAssignee = task.getAssignee();

        task.setTitle(taskRequestDTO.title());
        task.setDescription(taskRequestDTO.description());
        task.setDueDate(taskRequestDTO.dueDate());
        task.setDone(taskRequestDTO.done() != null ? taskRequestDTO.done() : task.getDone());
        task.setAssignee(resolveProjectMember(task.getMilestone().getProject(), taskRequestDTO.assigneeId(), true));

        MilestoneTask saved = milestoneTaskRepository.save(task);

        if (saved.getAssignee() != null && (previousAssignee == null || !previousAssignee.getId().equals(saved.getAssignee().getId()))) {
            notificationService.notify(
                    List.of(saved.getAssignee()),
                    getCurrentUser(),
                    saved.getMilestone().getProject(),
                    NotificationType.TASK_ASSIGNED,
                    "milestone_task",
                    saved.getId(),
                    "You were assigned the task \"" + saved.getTitle() + "\""
            );
        }

        if (!wasDone && saved.isDone()) {
            notificationService.notify(
                    notificationService.getProjectLeaders(saved.getMilestone().getProject()),
                    getCurrentUser(),
                    saved.getMilestone().getProject(),
                    NotificationType.TASK_COMPLETED,
                    "milestone_task",
                    saved.getId(),
                    "Task \"" + saved.getTitle() + "\" was completed"
            );
        }

        return MilestoneTaskMapper.toDTO(saved);
    }


    // helpers

    private User findUserById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }


    private Client findClientById(Long id) {
        return clientRepository.findById(id).orElseThrow(() -> new RuntimeException("Client not found"));

    }

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof User user) {
            return user;
        }
        throw new AccessDeniedException("Authenticated user not found");
    }

    private ProjectMember findProjectMember(Project project, Long userId) {
        return project.getMembers().stream()
                .filter(member -> member.getUser() != null && member.getUser().getId().equals(userId))
                .findFirst()
                .orElse(null);
    }

    private void requireProjectMember(Project project) {
        User currentUser = getCurrentUser();
        if (findProjectMember(project, currentUser.getId()) == null) {
            throw new AccessDeniedException("Only project members can perform this action");
        }
    }

    private void requireProjectManagementAccess(Project project) {
        User currentUser = getCurrentUser();
        ProjectMember membership = findProjectMember(project, currentUser.getId());

        if (membership == null) {
            throw new AccessDeniedException("Only project members can manage this project");
        }

        Set<String> allowedRoles = Set.of(UserRole.PROJECT_LEADER.name(), UserRole.DEPARTMENT_LEADER.name(), UserRole.PROJECT_MANAGER.name());
        if (!allowedRoles.contains(membership.getMemberRole())) {
            throw new AccessDeniedException("Only the project leader or department leader can manage milestones and tasks");
        }
    }

    private User resolveProjectMember(Project project, Long userId, boolean allowNull) {
        if (userId == null) {
            if (allowNull) {
                return null;
            }
            throw new AccessDeniedException("Assignee is required");
        }

        User user = findUserById(userId);
        if (findProjectMember(project, userId) == null) {
            throw new AccessDeniedException("Assignee must be a member of this project");
        }
        return user;
    }

    private Project findProjectById(Long id) {
        return projectRepository.findProjectById(id).orElseThrow(() -> new RuntimeException("Project not found"));
    }

}
