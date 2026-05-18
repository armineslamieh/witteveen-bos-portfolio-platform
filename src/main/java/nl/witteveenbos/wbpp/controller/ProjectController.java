package nl.witteveenbos.wbpp.controller;


import lombok.AllArgsConstructor;
import nl.witteveenbos.wbpp.service.ProjectService;
import nl.witteveenbos.wbpp.dto.request.ProjectRequestDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectResponseDTO;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@AllArgsConstructor
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    @GetMapping
    public List<ProjectResponseDTO> getProjects() {
        return projectService.getAllProjects();
    }

    @GetMapping("/{projectId}")
    public ProjectResponseDTO getProject(@PathVariable Long projectId) {
        return projectService.getProjectById(projectId);
    }

    @PostMapping
    public ProjectResponseDTO createProject(@RequestBody ProjectRequestDTO projectRequestDTO) {
        return projectService.createProject(projectRequestDTO);
    }
}
