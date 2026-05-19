package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.Milestone;
import nl.witteveenbos.wbpp.dto.response.MilestoneResponseDTO;

import java.util.stream.Collectors;

public class MilestoneMapper {

    public static MilestoneResponseDTO toDTO(Milestone milestone) {
        return new MilestoneResponseDTO(
                milestone.getId(),
                milestone.getProject() != null ? milestone.getProject().getId() : null,
                milestone.getTitle(),
                milestone.getDescription(),
                milestone.getDueDate(),
                milestone.getCreatedAt(),
                milestone.getTasks().stream().map(MilestoneTaskMapper::toDTO).collect(Collectors.toList())
        );
    }
}
