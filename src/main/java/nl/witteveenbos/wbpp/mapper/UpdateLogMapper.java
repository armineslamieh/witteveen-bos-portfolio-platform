package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.UpdateLog;
import nl.witteveenbos.wbpp.dto.response.UpdateLogResponseDTO;

public class UpdateLogMapper {
    public static UpdateLogResponseDTO toDTO(UpdateLog updateLog) {

        return new UpdateLogResponseDTO(updateLog.getId(), updateLog.getContent(), updateLog.getAuthor() != null ? updateLog.getAuthor().getId() : null,
                updateLog.getAuthor() != null ? updateLog.getAuthor().getFullName() : null);
    }
}
