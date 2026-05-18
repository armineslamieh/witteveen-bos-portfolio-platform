package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.ClosureChecklistItem;
import nl.witteveenbos.wbpp.dto.response.ClosureChecklistItemResponseDTO;

public class ClosureChecklistItemMapper {

    public static ClosureChecklistItemResponseDTO toDTO(ClosureChecklistItem closureChecklistItem) {
        return new ClosureChecklistItemResponseDTO(closureChecklistItem.getId(), closureChecklistItem.getItem(), closureChecklistItem.getChecked());
    }

}
