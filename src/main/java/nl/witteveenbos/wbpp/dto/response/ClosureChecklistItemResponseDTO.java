package nl.witteveenbos.wbpp.dto.response;

public record ClosureChecklistItemResponseDTO(
        Long id,
        String item,
        boolean checked
) {
}
