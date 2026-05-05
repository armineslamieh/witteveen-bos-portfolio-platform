package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;

import java.math.BigDecimal;
import java.util.List;

@NoArgsConstructor
@Getter
@Setter
public class ProjectRequestDTO {

    private String name;
    private String shortName;
    @Size(max = 500)
    private String description;
    private Long clientId;
    private Long leadUserId;
    private Phase phase;
    private boolean isComplex;
    private String country;
    private BigDecimal budget;
    private BigDecimal budgetSpent;
    private ComplexityRating complexityRating;
    private String complexityDescription;

    //use ids (all as team members)
    private List<Long> memberIds;

}
