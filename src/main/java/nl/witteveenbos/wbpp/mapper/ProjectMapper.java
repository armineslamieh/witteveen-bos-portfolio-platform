package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.Project;
import nl.witteveenbos.wbpp.domain.ProjectMember;
import nl.witteveenbos.wbpp.dto.request.ProjectApprovedRequestDTO;
import nl.witteveenbos.wbpp.dto.response.MemberDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectApprovedResponseDTO;

import java.math.BigDecimal;
import java.util.stream.Collectors;

public class ProjectMapper {

    public static ProjectApprovedResponseDTO toDTO(Project project) {
        return new ProjectApprovedResponseDTO(
                project.getId(), project.getCode(), project.getName(),
                project.getShortName(), project.getDescription(),
                project.getClient() != null ? project.getClient().getName() : null,
                project.getClient() != null ? project.getClient().getId() : null,
            project.getClient() != null ? project.getClient().getEmail() : null,
            project.getClient() != null ? project.getClient().getPhone() : null,
                project.getLead() != null ? project.getLead().getFullName() : null,
                project.getLead() != null ? project.getLead().getId() : null,
                project.getPhase(),
                project.getStatus(),
                project.isComplex(),
                project.getCountry(),
                project.getBudget(),
                project.getBudgetSpent(),
                project.getComplexityRating(),
                project.getComplexityDescription(),
                project.getMembers().stream().map(ProjectMapper::mapMember).collect(Collectors.toList())

        );
    }

    public static Project toEntity(ProjectApprovedRequestDTO dto) {
        Project project = new Project();
        project.setName(dto.name());
        project.setShortName(dto.shortName());
        project.setDescription(dto.description());
        project.setPhase(dto.phase());
        project.setComplex(dto.isComplex());
        if (dto.isComplex()) {
            project.setComplexityRating(dto.complexityRating());
            project.setComplexityDescription(dto.complexityDescription());
        }
        project.setCountry(dto.country());
        project.setBudget(dto.budget());
        project.setBudgetSpent(dto.budgetSpent() != null ? dto.budgetSpent() : BigDecimal.ZERO);

        return project;
    }


    // we map bc we need role too
    private static MemberDTO mapMember(ProjectMember member) {
        return new MemberDTO(member.getUser().getId(), member.getUser().getFullName(), member.getMemberRole());
    }
}
