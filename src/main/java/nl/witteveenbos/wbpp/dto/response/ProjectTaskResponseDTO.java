package nl.witteveenbos.wbpp.dto.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
public class ProjectTaskResponseDTO {

    private Long id;
    private String title;
    private String description;
    private Boolean done;

    private Long assigneeId;
    private String assigneeName;


}
