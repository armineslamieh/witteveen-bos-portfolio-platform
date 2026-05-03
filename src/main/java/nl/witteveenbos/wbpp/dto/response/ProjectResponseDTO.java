package nl.witteveenbos.wbpp.dto.response;


import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;
import nl.witteveenbos.wbpp.domain.ProjectType;

import java.math.BigDecimal;
import java.util.List;

@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
public class ProjectResponseDTO {

    private Long id;
    private Integer code;

    private String name;
    private String shortName;
    private String description;

    private String clientName;
    private Long clientId;

    private String leadName;
    private Long leadUserId;

    private Phase phase;
    private ProjectType projectType;
    private String country;

    private BigDecimal budget;
    private BigDecimal budgetSpent;
    private ComplexityRating complexityRating;
    private String complexityDescription;

    private List<MemberDTO> members;
}
