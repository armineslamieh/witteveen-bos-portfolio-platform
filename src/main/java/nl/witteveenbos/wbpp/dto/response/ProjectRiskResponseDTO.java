package nl.witteveenbos.wbpp.dto.response;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import nl.witteveenbos.wbpp.domain.SeverityType;

@NoArgsConstructor
@Getter
@Setter
public class ProjectRiskResponseDTO {

    private Long id;
    private String description;
    private SeverityType severity;
}
