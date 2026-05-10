package nl.witteveenbos.wbpp.dto.response;

public record UpdateLogResponseDTO(
         Long id,
         String content,
         Long authorId,
         String authorName
) {
}
