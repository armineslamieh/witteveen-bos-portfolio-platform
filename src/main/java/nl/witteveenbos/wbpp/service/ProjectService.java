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

import java.io.Closeable;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

@Service
public class ProjectService {
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ClientRepository clientRepository;


    public ProjectService(ProjectRepository projectRepository, UserRepository userRepository, ClientRepository clientRepository) {
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.clientRepository = clientRepository;
    }


    public ProjectResponseDTO createProject(ProjectRequestDTO projectRequestDTO) {
        Project project = ProjectMapper.toEntity(projectRequestDTO);

        Client client = findClientById(projectRequestDTO.getClientId());
        project.setClient(client);


        User lead = findUserById(projectRequestDTO.getLeadUserId());
        project.setLead(lead);
        project.addMember(lead, UserRole.PROJECT_LEADER);

        if (projectRequestDTO.isComplex()) {
            project.setComplexityRating(projectRequestDTO.getComplexityRating());
            project.setComplexityDescription(projectRequestDTO.getComplexityDescription());
        }

        if (projectRequestDTO.getMemberIds() != null && !projectRequestDTO.getMemberIds().isEmpty()) {
            for (Long userId : projectRequestDTO.getMemberIds()) {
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
        Project project = getProjectById(id);
        projectRepository.delete(project);
    }


    public void removeUserFromProject(Long projectId, Long userId) {
        Project project = getProjectById(projectId);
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
        Project project = getProjectById(projectId);
        User user = findUserById(userId);

        boolean alreadyMember = project.getMembers().stream()
                .anyMatch(m -> m.getUser() != null && m.getUser().getId().equals(userId));

        if (alreadyMember) {
            throw new RuntimeException("User is already a member of this project");
        }

        project.addMember(user, UserRole.TEAM_MEMBER);

    }


    public ProjectTaskResponseDTO addTaskToProject(ProjectTaskRequestDTO projectTaskRequestDTO) {
        Project project = getProjectById(projectTaskRequestDTO.getProjectId());
        User assignee = null;
        if (projectTaskRequestDTO.getAssigneeId() != null) {
            assignee = userRepository.findById(projectTaskRequestDTO.getAssigneeId()).orElseThrow(() -> new RuntimeException("User not found"));

        }

        ProjectTask task = new ProjectTask();
        task.setTitle(projectTaskRequestDTO.getTitle());
        task.setDescription(projectTaskRequestDTO.getDescription());
        task.setProject(project);
        task.setAssignee(assignee);

        project.addTask(task);
        Project saved = projectRepository.save(project);

        ProjectTask savedTask = saved.getTasks().get(saved.getTasks().size() - 1);
        return ProjectTaskMapper.toDTO(savedTask);
    }


    public ProjectRiskResponseDTO addRiskToProject(ProjectRiskRequestDTO projectRiskRequestDTO) {
        Project project = getProjectById(projectRiskRequestDTO.getProjectId());

        ProjectRisk projectRisk = new ProjectRisk();
        projectRisk.setDescription(projectRiskRequestDTO.getDescription());
        projectRisk.setSeverity(projectRiskRequestDTO.getSeverity());
        project.addRisk(projectRisk);
        Project saved = projectRepository.save(project);

        ProjectRisk savedRisk = saved.getProjectRisksList().get(saved.getProjectRisksList().size() - 1);
        return ProjectRiskMapper.toDTO(savedRisk);


    }

    public ProjectResponseDTO advancePhaseOfProject(Long id) {
        Project project = getProjectById(id);
        project.advancePhase();

        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }


    public ProjectResponseDTO updateBudgetOfProject(Long id, BigDecimal spent) {
        Project project = getProjectById(id);
        project.setBudget(spent);
        Project saved = projectRepository.save(project);
        return ProjectMapper.toDTO(saved);
    }

    public ProjectTaskResponseDTO toggleTask(Long projectId, Long taskId) {
        Project project = getProjectById(projectId);
        ProjectTask task = project.getTasks().stream().filter(t -> t.getId().equals(taskId)).findFirst().orElseThrow(() -> new RuntimeException("Task not found"));
        task.toggle();

        projectRepository.save(project);

        return ProjectTaskMapper.toDTO(task);

    }


    public UpdateLogResponseDTO addLogToProject(UpdateLogRequestDTO updateLogRequestDTO) {
        Project project = getProjectById(updateLogRequestDTO.getProjectId());
        User user = null;
        if (updateLogRequestDTO.getAuthorId() != null) {
            user = findUserById(updateLogRequestDTO.getAuthorId());
        }


        UpdateLog newLog = new UpdateLog();
        newLog.setAuthor(user);
        newLog.setProject(project);
        newLog.setContent(updateLogRequestDTO.getContent());
        project.getLogs().add(newLog);
        projectRepository.save(project);

        return UpdateLogMapper.toDTO(newLog);

    }


    public ProjectResponseDTO checkItemOfProject(ClosureChecklistItemRequestDTO closureChecklistItemRequestDTO) {
        Project project = getProjectById(closureChecklistItemRequestDTO.getProjectId());

        ClosureChecklistItem item = project.getClosureChecklist().stream().filter(i -> i.getItem().equals(closureChecklistItemRequestDTO.getItem())).findFirst().orElseThrow(() -> new RuntimeException("Checklist item not found "));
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

    private Project getProjectById(Long id) {
        return projectRepository.findProjectById(id).orElseThrow(() -> new RuntimeException("Project not found"));
    }

}
