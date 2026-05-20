package nl.witteveenbos.wbpp.dto.request;

import jakarta.validation.constraints.Size;

public record ProjectCreateRequestDTO(

        String name,
        String shortName,
        @Size(max = 500)
        String description,
        Long clientId,
        Long leadUserId,
        String country

) {
}
