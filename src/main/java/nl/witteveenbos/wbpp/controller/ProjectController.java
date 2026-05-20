package nl.witteveenbos.wbpp.controller;

import java.util.Map;
import lombok.AllArgsConstructor;
import nl.witteveenbos.wbpp.dto.request.*;
import nl.witteveenbos.wbpp.service.ProjectService;
import nl.witteveenbos.wbpp.dto.response.MilestoneResponseDTO;
import nl.witteveenbos.wbpp.dto.response.MilestoneTaskResponseDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectApprovedResponseDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.security.access.prepost.PreAuthorize;

import jakarta.validation.Valid;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api/project")
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public List<ProjectApprovedResponseDTO> getProjects() {
        return projectService.getAllProjects();
    }

    @GetMapping("/{projectId}")
    public ProjectApprovedResponseDTO getProject(@PathVariable Long projectId) {
        return projectService.getProjectById(projectId);
    }

    @PostMapping
    public ProjectApprovedResponseDTO createProject(@RequestBody ProjectApprovedRequestDTO projectRequestDTO) {
        return projectService.createProject(projectRequestDTO);
    }

    @PostMapping("/request")
    public ProjectApprovedResponseDTO createProjectRequest(@Valid @RequestBody ProjectCreateRequestDTO projectCreateRequestDTO) {
        return projectService.createProjectRequest(projectCreateRequestDTO);
    }

    @PutMapping("/{projectId}/approve")
    public ProjectApprovedResponseDTO approveProject(@PathVariable Long projectId) {
        return projectService.approveProject(projectId);
    }

    @PutMapping("/{projectId}/reject")
    public ProjectApprovedResponseDTO rejectProject(@PathVariable Long projectId) {
        return projectService.rejectProject(projectId);
    }

    @GetMapping("/pending")
    public List<ProjectApprovedResponseDTO> getPendingProjects() {
        return projectService.getPendingProjects();
    }

    @GetMapping("/{projectId}/milestones")
    @PreAuthorize("isAuthenticated()")
    public java.util.List<MilestoneResponseDTO> getMilestones(@PathVariable Long projectId) {
        return projectService.getMilestonesByProject(projectId);
    }

    @GetMapping("/{projectId}/milestones/{milestoneId}/tasks")
    @PreAuthorize("isAuthenticated()")
    public java.util.List<MilestoneTaskResponseDTO> getMilestoneTasks(
            @PathVariable Long projectId,
            @PathVariable Long milestoneId) {
        return projectService.getMilestoneTasks(projectId, milestoneId);
    }

    @PutMapping("/{projectId}/members/{userId}/role")
    @PreAuthorize("isAuthenticated()")
    public ProjectApprovedResponseDTO updateMemberRole(
            @PathVariable Long projectId,
            @PathVariable Long userId,
            @Valid @RequestBody ProjectMemberRoleRequestDTO requestDTO) {
        return projectService.updateMemberRole(projectId, userId, requestDTO);
    }

    @PostMapping("/{projectId}/milestones")
    @PreAuthorize("isAuthenticated()")
    public MilestoneResponseDTO createMilestone(
            @PathVariable Long projectId,
            @Valid @RequestBody MilestoneRequestDTO milestoneRequestDTO) {
        return projectService.createMilestone(projectId, milestoneRequestDTO);
    }

    @PutMapping("/{projectId}/milestones/{milestoneId}")
    @PreAuthorize("isAuthenticated()")
    public MilestoneResponseDTO updateMilestone(
            @PathVariable Long projectId,
            @PathVariable Long milestoneId,
            @Valid @RequestBody MilestoneRequestDTO milestoneRequestDTO) {
        return projectService.updateMilestone(projectId, milestoneId, milestoneRequestDTO);
    }

    @PostMapping("/{projectId}/milestones/{milestoneId}/tasks")
    @PreAuthorize("isAuthenticated()")
    public MilestoneTaskResponseDTO createMilestoneTask(
            @PathVariable Long projectId,
            @PathVariable Long milestoneId,
            @Valid @RequestBody MilestoneTaskRequestDTO taskRequestDTO) {
        return projectService.createMilestoneTask(projectId, milestoneId, taskRequestDTO);
    }

    @PutMapping("/{projectId}/milestones/{milestoneId}/tasks/{taskId}")
    @PreAuthorize("isAuthenticated()")
    public MilestoneTaskResponseDTO updateMilestoneTask(
            @PathVariable Long projectId,
            @PathVariable Long milestoneId,
            @PathVariable Long taskId,
            @Valid @RequestBody MilestoneTaskRequestDTO taskRequestDTO) {
        return projectService.updateMilestoneTask(projectId, milestoneId, taskId, taskRequestDTO);
    }
    @GetMapping("/{projectId}/phase")
    public Map<String, String> getProjectPhase(@PathVariable Long projectId) {
            ProjectResponseDTO project = projectService.getProjectById(projectId);
            Map<String, String> response = new HashMap<>();
            response.put("phase", project.getPhase().name()); // e.g., "PROPOSAL"
        return response;
    } 
}
