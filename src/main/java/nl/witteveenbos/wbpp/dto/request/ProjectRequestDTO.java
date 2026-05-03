package nl.witteveenbos.wbpp.dto.request;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;
import nl.witteveenbos.wbpp.domain.ProjectType;


import java.math.BigDecimal;
import java.util.List;

@NoArgsConstructor
@Getter
@Setter
public class ProjectRequestDTO {

    private String name;
    private String shortName;
    private String description;
    private Long clientId;
    private Long leadUserId;
    private Phase phase;
    private ProjectType projectType;
    private String country;
    private BigDecimal budget;
    private BigDecimal budgetSpent;
    private ComplexityRating complexityRating;
    private String complexityDescription;

    private List<Long> memberIds;


}
