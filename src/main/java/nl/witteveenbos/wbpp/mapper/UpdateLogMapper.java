package nl.witteveenbos.wbpp.mapper;

import nl.witteveenbos.wbpp.domain.UpdateLog;
import nl.witteveenbos.wbpp.dto.response.UpdateLogResponseDTO;

public class UpdateLogMapper {
    public static UpdateLogResponseDTO toDTO(UpdateLog updateLog){
        UpdateLogResponseDTO updateLogResponseDTO=new UpdateLogResponseDTO();
        updateLogResponseDTO.setId(updateLog.getId());
        updateLogResponseDTO.setContent(updateLog.getContent());
        if (updateLog.getAuthor()!=null){
            updateLogResponseDTO.setAuthorId(updateLog.getAuthor().getId());
            updateLogResponseDTO.setAuthorName(updateLog.getAuthor().getFullName());
        }

        return updateLogResponseDTO;
    }
}
