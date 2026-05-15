package nl.witteveenbos.wbpp.service;

import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Project;
import nl.witteveenbos.wbpp.repository.ProjectRepository;
import nl.witteveenbos.wbpp.repository.ProjectRiskRepository;
import org.springframework.stereotype.Service;

/**
 * Handles automatic complexity recalculation based on project risk count.
 * 
 * Complexity thresholds:
 * - 0-2 risks: NON_COMPLEX, no rating
 * - 3-4 risks: COMPLEX, LOW
 * - 5-7 risks: COMPLEX, MEDIUM
 * - 8-9 risks: COMPLEX, HIGH
 * - 10+ risks: COMPLEX, VERY_HIGH
 */
@Service
public class ComplexityService {

    private final ProjectRepository projectRepository;
    private final ProjectRiskRepository projectRiskRepository;

    public ComplexityService(ProjectRepository projectRepository, ProjectRiskRepository projectRiskRepository) {
        this.projectRepository = projectRepository;
        this.projectRiskRepository = projectRiskRepository;
    }

    /**
     * Recalculate project complexity based on current risk count.
     * Automatically updates is_complex and complexity_rating.
     * 
     * Invoked after:
     * - Risk is added
     * - Risk is deleted
     * - Initial risks are set during NEW_REQUEST→PROPOSAL approval
     */
    public void recalculate(Long projectId) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new RuntimeException("Project not found: " + projectId));

        int riskCount = projectRiskRepository.countByProjectId(projectId);

        // Determine complexity and rating based on risk threshold
        if (riskCount < 3) {
            project.setComplex(false);
            project.setComplexityRating(null);
        } else if (riskCount <= 4) {
            project.setComplex(true);
            project.setComplexityRating(ComplexityRating.LOW);
        } else if (riskCount <= 7) {
            project.setComplex(true);
            project.setComplexityRating(ComplexityRating.MEDIUM);
        } else if (riskCount <= 9) {
            project.setComplex(true);
            project.setComplexityRating(ComplexityRating.HIGH);
        } else {
            project.setComplex(true);
            project.setComplexityRating(ComplexityRating.VERY_HIGH);
        }

        projectRepository.save(project);
    }
}
