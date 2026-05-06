package nl.witteveenbos.wbpp.controller;


import lombok.AllArgsConstructor;
import nl.witteveenbos.wbpp.dto.request.ProjectRequestDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectResponseDTO;
import nl.witteveenbos.wbpp.service.ProjectService;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@AllArgsConstructor
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    @PostMapping
    public ProjectResponseDTO createProject(@RequestBody ProjectRequestDTO projectRequestDTO) {
        return projectService.createProject(projectRequestDTO);
    }
}
