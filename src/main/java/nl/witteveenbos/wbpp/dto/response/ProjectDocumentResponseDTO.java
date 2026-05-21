package nl.witteveenbos.wbpp.dto.response;

public record ProjectDocumentResponseDTO(
        Long id,
        String fileName,
        String url
) {
}