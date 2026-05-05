package com.kanban.repository;

import com.kanban.model.KanbanNode;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface KanbanNodeRepository extends MongoRepository<KanbanNode, String> {
    List<KanbanNode> findByStage(int stage);
}
