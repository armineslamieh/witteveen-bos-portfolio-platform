package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.*;
import nl.witteveenbos.wbpp.dto.request.ProjectRequestDTO;
import nl.witteveenbos.wbpp.repository.ClientRepository;
import nl.witteveenbos.wbpp.repository.ProjectRepository;
import nl.witteveenbos.wbpp.repository.UserRepository;
import org.springframework.stereotype.Service;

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


    // input will be replaced with (DTO) that's for the next issue
    public Project createProject(ProjectRequestDTO projectRequestDTO) {
        Project project = new Project();
        project.setName(projectRequestDTO.getName());
        project.setShortName(projectRequestDTO.getShortName());
        project.setDescription(projectRequestDTO.getDescription());

        if (projectRequestDTO.isComplex()) {
            project.setComplexityRating(projectRequestDTO.getComplexityRating());
            project.setComplexityDescription(projectRequestDTO.getComplexityDescription());

        }

        project.setPhase(projectRequestDTO.getPhase());
        project.setIsComplex(projectRequestDTO.isComplex());
        project.setCountry(projectRequestDTO.getCountry());
        project.setBudget(projectRequestDTO.getBudget());
        project.setBudgetSpent(projectRequestDTO.getBudgetSpent() != null ? projectRequestDTO.getBudgetSpent() : BigDecimal.ZERO);

        if (projectRequestDTO.getClientId() != null) {
            Client client = findClientById(projectRequestDTO.getClientId());
            project.setClient(client);
        }

        User lead = findUserById(projectRequestDTO.getLeadUserId());
        project.setLead(lead);
        project.addMember(lead, UserRole.PROJECT_LEADER);

        if (projectRequestDTO.getMemberIds() != null) {
            for (Long userId : projectRequestDTO.getMemberIds()) {
                User user = findUserById(userId);

                if (!user.getId().equals(lead.getId())) {
                    project.addMember(user, UserRole.TEAM_MEMBER);
                }
            }
        }


        return projectRepository.save(project);
    }

    public List<Project> getAllProjects() {
        return projectRepository.findAllProjects();
    }


    public List<Project> getProjectByName(String name) {
        return projectRepository.findProjectByProjectName(name);

    }

    public Project getProjectByCode(Integer code) {
        return projectRepository.findProjectByCode(code).orElseThrow(() -> new RuntimeException("Project not found"));

    }


    public List<Project> getProjectByClientName(String clientName) {
        return projectRepository.findProjectByClientName(clientName);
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


    public ProjectTask addTaskToProject(Long projectId, String title, String description, Long assigneeId) {
        Project project = getProjectById(projectId);
        User assignee = null;
        if (assigneeId != null) {
            assignee = userRepository.findById(assigneeId).orElseThrow(() -> new RuntimeException("User not found"));

        }

        ProjectTask task = new ProjectTask();
        task.setTitle(title);
        task.setDescription(description);
        task.setProject(project);
        task.setAssignee(assignee);

        project.getTasks().add(task);
        projectRepository.save(project);
        return task;
    }


    public Project advancePhaseOfProject(Long id) {
        Project project = getProjectById(id);
        project.advancePhase();

        return projectRepository.save(project);
    }


    public Project updateBudgetOfProject(Long id, BigDecimal spent) {
        Project project = getProjectById(id);
        project.setBudget(spent);

        return projectRepository.save(project);
    }

    public ProjectTask toggleTask(Long projectId, Long taskId) {
        Project project = getProjectById(projectId);
        ProjectTask task = project.getTasks().stream().filter(t -> t.getId().equals(taskId)).findFirst().orElseThrow(() -> new RuntimeException("Task not found"));
        task.toggle();

        projectRepository.save(project);

        return task;

    }


    public UpdateLog addLogToProject(Long projectId, String content, String username) {
        Project project = getProjectById(projectId);
        Optional<User> user = userRepository.findUserByUsername(username);


        UpdateLog newLog = new UpdateLog();
        newLog.setAuthor(user.orElse(null));
        newLog.setProject(project);
        newLog.setContent(content);
        project.getLogs().add(newLog);
        projectRepository.save(project);

        return newLog;

    }


    public Project checkItemOfProject(Long projectId, String itemKey) {
        Project project = getProjectById(projectId);

        ClosureChecklistItem item = project.getClosureChecklist().stream().filter(i -> i.getItem().equals(itemKey)).findFirst().orElseThrow(() -> new RuntimeException("Checklist item not found "));
        item.check();

        return projectRepository.save(project);
    }


    // helpers

    public User findUserById(Long id) {
        return userRepository.findById(id).orElseThrow(() -> new RuntimeException("User not found"));
    }


    public Client findClientById(Long id) {
        return clientRepository.findById(id).orElseThrow(() -> new RuntimeException("Client not found"));

    }

    public Project getProjectById(Long id) {
        return projectRepository.findProjectById(id).orElseThrow(() -> new RuntimeException("Project not found"));
    }

}
