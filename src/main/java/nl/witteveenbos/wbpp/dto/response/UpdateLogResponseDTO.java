package nl.witteveenbos.wbpp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class UpdateLogResponseDTO {

    private Long id;
    private String content;
    private Long authorId;
    private String authorName;


}
