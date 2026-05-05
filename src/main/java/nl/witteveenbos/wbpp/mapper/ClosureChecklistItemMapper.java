package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.ClosureChecklistItem;
import nl.witteveenbos.wbpp.dto.response.ClosureChecklistItemResponseDTO;

public class ClosureChecklistItemMapper {

    public static ClosureChecklistItemResponseDTO toDTO(ClosureChecklistItem closureChecklistItem) {
        ClosureChecklistItemResponseDTO closureChecklistItemResponseDTO = new ClosureChecklistItemResponseDTO();
        closureChecklistItemResponseDTO.setId(closureChecklistItem.getId());
        closureChecklistItemResponseDTO.setItem(closureChecklistItem.getItem());
        closureChecklistItemResponseDTO.setChecked(closureChecklistItem.getChecked());
        return closureChecklistItemResponseDTO;
    }

}
