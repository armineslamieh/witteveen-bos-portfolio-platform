package nl.witteveenbos.wbpp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class ClosureChecklistItemResponseDTO {

    private Long id;
    private String item;
    private boolean checked;



}
