package nl.witteveenbos.wbpp.dto.request;

import nl.witteveenbos.wbpp.domain.ComplexityRating;
import nl.witteveenbos.wbpp.domain.Phase;


import java.math.BigDecimal;
import java.util.List;

public class ProjectRequestDTO {

    private String name;
    private String shortName;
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

    private List<Long> memberIds;

    public ProjectRequestDTO() {
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getShortName() {
        return shortName;
    }

    public void setShortName(String shortName) {
        this.shortName = shortName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public Long getClientId() {
        return clientId;
    }

    public void setClientId(Long clientId) {
        this.clientId = clientId;
    }

    public Long getLeadUserId() {
        return leadUserId;
    }

    public void setLeadUserId(Long leadUserId) {
        this.leadUserId = leadUserId;
    }

    public Phase getPhase() {
        return phase;
    }

    public void setPhase(Phase phase) {
        this.phase = phase;
    }

    public boolean isComplex() {
        return isComplex;
    }

    public void setIsComplex(boolean isComplex) {
        this.isComplex = isComplex;
    }

    public String getCountry() {
        return country;
    }

    public void setCountry(String country) {
        this.country = country;
    }

    public BigDecimal getBudget() {
        return budget;
    }

    public void setBudget(BigDecimal budget) {
        this.budget = budget;
    }

    public BigDecimal getBudgetSpent() {
        return budgetSpent;
    }

    public void setBudgetSpent(BigDecimal budgetSpent) {
        this.budgetSpent = budgetSpent;
    }

    public ComplexityRating getComplexityRating() {
        return complexityRating;
    }

    public void setComplexityRating(ComplexityRating complexityRating) {
        this.complexityRating = complexityRating;
    }

    public String getComplexityDescription() {
        return complexityDescription;
    }

    public void setComplexityDescription(String complexityDescription) {
        this.complexityDescription = complexityDescription;
    }

    public List<Long> getMemberIds() {
        return memberIds;
    }

    public void setMemberIds(List<Long> memberIds) {
        this.memberIds = memberIds;
    }


}
