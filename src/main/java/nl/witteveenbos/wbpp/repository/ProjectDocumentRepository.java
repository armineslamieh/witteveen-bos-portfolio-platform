package nl.witteveenbos.wbpp.repository;

import nl.witteveenbos.wbpp.domain.ProjectDocument;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ProjectDocumentRepository extends JpaRepository<ProjectDocument, Long> {
    List<ProjectDocument> findByProjectIdOrderByIdDesc(Long projectId);
}