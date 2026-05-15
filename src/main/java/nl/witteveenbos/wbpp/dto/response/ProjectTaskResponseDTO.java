package nl.witteveenbos.wbpp.dto.response;

public record ProjectTaskResponseDTO(
        Long id,
        String title,
        String description,
        Boolean done,
        Long assigneeId,
        String assigneeName
) {
}
