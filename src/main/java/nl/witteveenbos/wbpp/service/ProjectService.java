package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.*;
import nl.witteveenbos.wbpp.dto.request.*;
import nl.witteveenbos.wbpp.dto.response.ProjectResponseDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectRiskResponseDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectTaskResponseDTO;
import nl.witteveenbos.wbpp.dto.response.UpdateLogResponseDTO;
import nl.witteveenbos.wbpp.mapper.ProjectMapper;
import nl.witteveenbos.wbpp.mapper.ProjectRiskMapper;
import nl.witteveenbos.wbpp.mapper.ProjectTaskMapper;
import nl.witteveenbos.wbpp.mapper.UpdateLogMapper;
import nl.witteveenbos.wbpp.repository.ClientRepository;
import nl.witteveenbos.wbpp.repository.ProjectRepository;
import nl.witteveenbos.wbpp.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Service
public class ProjectService {
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ClientRepository clientRepository;
    private final PhaseApprovalService phaseApprovalService;


    public ProjectService(ProjectRepository projectRepository, UserRepository userRepository, ClientRepository clientRepository, PhaseApprovalService phaseApprovalService) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.clientRepository = clientRepository;
        this.phaseApprovalService = phaseApprovalService;
    }


    public ProjectResponseDTO createProject(ProjectRequestDTO projectRequestDTO) {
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

    public List<ProjectResponseDTO> getAllProjects() {
        return projectRepository.findAllProjects().stream().map(ProjectMapper::toDTO).toList();
    }

    public ProjectResponseDTO getProjectById(Long id) {
        return ProjectMapper.toDTO(findProjectById(id));
    }


    public List<ProjectResponseDTO> getProjectByName(String name) {
        return projectRepository.findProjectByProjectName(name).stream().map(ProjectMapper::toDTO).toList();

    }

    public ProjectResponseDTO getProjectByCode(Integer code) {
        Project project = projectRepository.findProjectByCode(code).orElseThrow(() -> new RuntimeException("Project not found"));
        return ProjectMapper.toDTO(project);
    }


    public List<ProjectResponseDTO> getProjectByClientName(String clientName) {
        return projectRepository.findProjectByClientName(clientName).stream().map(ProjectMapper::toDTO).toList();
    }

    public void deleteProjectById(Long id) {
        Project project = findProjectById(id);
        projectRepository.delete(project);
    }


    public void removeUserFromProject(Long projectId, Long userId) {
        Project project = findProjectById(projectId);
        User user = findUserById(userId);

        if (project.getLead() != null && project.getLead().getId().equals(userId)) {
            throw new RuntimeException("Cannot remove the project lead from members");
        }

        boolean removed = project.getMembers().removeIf(member -> member.getUser() != null && member.getUser().getId().equals(user.getId()));

        if (!removed) {
            throw new RuntimeException("User is not a member of this project");
        }
    }


    public void addTeamMember(Long projectId, Long userId) {
        Project project = findProjectById(projectId);
        User user = findUserById(userId);

        boolean alreadyMember = project.getMembers().stream()
                .anyMatch(m -> m.getUser() != null && m.getUser().getId().equals(userId));

        if (alreadyMember) {
            throw new RuntimeException("User is already a member of this project");
        }

        project.addMember(user, UserRole.TEAM_MEMBER);

    }


    public ProjectTaskResponseDTO addTaskToProject(ProjectTaskRequestDTO projectTaskRequestDTO) {
        Project project = findProjectById(projectTaskRequestDTO.projectId());
        User assignee = null;
        if (projectTaskRequestDTO.assigneeId() != null) {
            assignee = userRepository.findById(projectTaskRequestDTO.assigneeId()).orElseThrow(() -> new RuntimeException("User not found"));

        }

        ProjectTask task = new ProjectTask();
        task.setTitle(projectTaskRequestDTO.title());
        task.setDescription(projectTaskRequestDTO.description());
        task.setProject(project);
        task.setAssignee(assignee);

        project.addTask(task);
        Project saved = projectRepository.save(project);

        ProjectTask savedTask = saved.getTasks().get(saved.getTasks().size() - 1);
        return ProjectTaskMapper.toDTO(savedTask);
    }


    public ProjectRiskResponseDTO addRiskToProject(ProjectRiskRequestDTO projectRiskRequestDTO) {
        Project project = findProjectById(projectRiskRequestDTO.projectId());

        ProjectRisk projectRisk = new ProjectRisk();
        projectRisk.setDescription(projectRiskRequestDTO.description());
        projectRisk.setSeverity(projectRiskRequestDTO.severity());
        project.addRisk(projectRisk);
        Project saved = projectRepository.save(project);

        ProjectRisk savedRisk = saved.getProjectRisksList().get(saved.getProjectRisksList().size() - 1);
        return ProjectRiskMapper.toDTO(savedRisk);


    }

    /**
     * Request a phase transition for approval by the DEPARTMENT_LEADER.
     * Does NOT immediately advance the phase.
     * Returns the pending approval request details.
     * 
     * The actual phase advance happens when the DEPARTMENT_LEADER approves the request.
     */
    public Object advancePhaseOfProject(Long projectId, Long requestedByUserId) {
        Project project = findProjectById(projectId);
        Phase nextPhase = project.getPhase().next();
        
        // Request an approval; returns ApprovalResponseDTO
        return phaseApprovalService.requestApproval(projectId, nextPhase, requestedByUserId);
    }

    /**
     * Internal method: directly advance the project phase without approval gate.
     * Called ONLY by PhaseApprovalService when an approval is confirmed.
     * 
     * Package-level visibility ensures it's not called externally.
     */
    static void advancePhaseInternal(Project project) {
        if (project != null) {
            project.advancePhase();
        }
    }


    public ProjectResponseDTO updateBudgetOfProject(Long id, BigDecimal spent) {
        Project project = findProjectById(id);
        project.setBudget(spent);
        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }

    public ProjectTaskResponseDTO toggleTask(Long projectId, Long taskId) {
        Project project = findProjectById(projectId);
        ProjectTask task = project.getTasks().stream().filter(t -> t.getId().equals(taskId)).findFirst().orElseThrow(() -> new RuntimeException("Task not found"));
        task.toggle();

        projectRepository.save(project);

        return ProjectTaskMapper.toDTO(task);

    }


    public UpdateLogResponseDTO addLogToProject(UpdateLogRequestDTO updateLogRequestDTO) {
        Project project = findProjectById(updateLogRequestDTO.projectId());
        User user = null;
        if (updateLogRequestDTO.authorId() != null) {
            user = findUserById(updateLogRequestDTO.authorId());
        }


        UpdateLog newLog = new UpdateLog();
        newLog.setAuthor(user);
        newLog.setProject(project);
        newLog.setContent(updateLogRequestDTO.content());
        project.getLogs().add(newLog);
        projectRepository.save(project);

        return UpdateLogMapper.toDTO(newLog);

    }


    public ProjectResponseDTO checkItemOfProject(ClosureChecklistItemRequestDTO closureChecklistItemRequestDTO) {
        Project project = findProjectById(closureChecklistItemRequestDTO.projectId());

        ClosureChecklistItem item = project.getClosureChecklist().stream().filter(i -> i.getItem().equals(closureChecklistItemRequestDTO.item())).findFirst().orElseThrow(() -> new RuntimeException("Checklist item not found "));
        item.check();
        Project saved = projectRepository.save(project);

        return ProjectMapper.toDTO(saved);
    }


    // helpers

    private User findUserById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }


    private Client findClientById(Long id) {
        return clientRepository.findById(id).orElseThrow(() -> new RuntimeException("Client not found"));

    }

    private Project findProjectById(Long id) {
        return projectRepository.findProjectById(id).orElseThrow(() -> new RuntimeException("Project not found"));
    }

}
