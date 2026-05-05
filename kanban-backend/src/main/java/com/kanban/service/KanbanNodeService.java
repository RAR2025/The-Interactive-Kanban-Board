package com.kanban.service;

import com.kanban.exception.InvalidStageException;
import com.kanban.model.KanbanNode;
import com.kanban.repository.KanbanNodeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class KanbanNodeService {
    private final KanbanNodeRepository kanbanNodeRepository;
    
    public List<KanbanNode> getAllNodes() {
        return kanbanNodeRepository.findAll();
    }
    
    public KanbanNode addNode(String lines) {
        KanbanNode node = KanbanNode.builder()
                .lines(lines)
                .stage(1)
                .build();
        return kanbanNodeRepository.save(node);
    }
    
    public void updateStage(String id, int newStage) {
        if (newStage < 1 || newStage > 4) {
            throw new InvalidStageException("Stage must be 1, 2, 3, or 4. Received: " + newStage);
        }
        Optional<KanbanNode> nodeOptional = kanbanNodeRepository.findById(id);
        if (nodeOptional.isPresent()) {
            KanbanNode node = nodeOptional.get();
            node.setStage(newStage);
            kanbanNodeRepository.save(node);
        }
    }
    
    public void deleteNode(String id) {
        kanbanNodeRepository.deleteById(id);
    }
}
