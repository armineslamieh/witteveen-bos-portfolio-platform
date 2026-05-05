package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.Project;
import nl.witteveenbos.wbpp.domain.ProjectMember;
import nl.witteveenbos.wbpp.dto.request.ProjectRequestDTO;
import nl.witteveenbos.wbpp.dto.response.MemberDTO;
import nl.witteveenbos.wbpp.dto.response.ProjectResponseDTO;

import java.math.BigDecimal;
import java.util.stream.Collectors;

public class ProjectMapper {

    public static ProjectResponseDTO toDTO(Project project) {
        ProjectResponseDTO dto = new ProjectResponseDTO();

        dto.setId(project.getId());
        dto.setCode(project.getCode());
        dto.setName(project.getName());
        dto.setShortName(project.getShortName());
        dto.setDescription(project.getDescription());

        if (project.getClient() != null) {
            dto.setClientId(project.getClient().getId());
            dto.setClientName(project.getClient().getName());
        }

        if (project.getLead() != null) {
            dto.setLeadUserId(project.getLead().getId());
            dto.setLeadName(project.getLead().getFullName());
        }
        dto.setPhase(project.getPhase());
        if (project.isComplex()) {
            dto.setComplexityRating(project.getComplexityRating());
            dto.setComplexityDescription(project.getComplexityDescription());
        }
        dto.setCountry(project.getCountry());
        dto.setBudget(project.getBudget());
        dto.setBudgetSpent(project.getBudgetSpent());


        dto.setMembers(
                project.getMembers()
                        .stream()
                        .map(ProjectMapper::mapMember)
                        .collect(Collectors.toList())
        );

        return dto;

    }

    public static Project toEntity(ProjectRequestDTO dto) {
        Project project = new Project();
        project.setName(dto.getName());
        project.setShortName(dto.getShortName());
        project.setDescription(dto.getDescription());
        project.setPhase(dto.getPhase());
        if (dto.isComplex()){
            project.setComplexityRating(dto.getComplexityRating());
            project.setComplexityDescription(dto.getComplexityDescription());
        }
        project.setCountry(dto.getCountry());
        project.setBudget(dto.getBudget());
        project.setBudgetSpent(dto.getBudgetSpent() != null ? dto.getBudgetSpent() : BigDecimal.ZERO);
        if (dto.isComplex()) {
            project.setComplexityRating(dto.getComplexityRating());
            project.setComplexityDescription(dto.getComplexityDescription());
        }

        return project;
    }


    // we map bc we need role too
    private static MemberDTO mapMember(ProjectMember member) {
        MemberDTO memberDTO = new MemberDTO();
        memberDTO.setUserId(member.getUser().getId());
        memberDTO.setFullName(member.getUser().getFullName());
        memberDTO.setRole(member.getMemberRole());
        return memberDTO;
    }
}
