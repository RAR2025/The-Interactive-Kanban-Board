package com.kanban.controller;

import com.kanban.exception.InvalidStageException;
import com.kanban.model.KanbanNode;
import com.kanban.service.KanbanNodeService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/nodes")
@CrossOrigin(origins = "http://localhost:5173")
@RequiredArgsConstructor
public class KanbanController {
    private final KanbanNodeService kanbanNodeService;
    
    @GetMapping
    public ResponseEntity<List<KanbanNode>> getAllNodes() {
        return ResponseEntity.ok(kanbanNodeService.getAllNodes());
    }
    
    @PostMapping
    public ResponseEntity<KanbanNode> addNode(@RequestBody Map<String, String> request) {
        String lines = request.get("lines");
        KanbanNode node = kanbanNodeService.addNode(lines);
        return ResponseEntity.status(HttpStatus.CREATED).body(node);
    }
    
    @PatchMapping("/{id}/stage")
    public ResponseEntity<Void> updateStage(@PathVariable String id, @RequestBody Map<String, Integer> request) {
        int stage = request.get("stage");
        kanbanNodeService.updateStage(id, stage);
        return ResponseEntity.noContent().build();
    }
    
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteNode(@PathVariable String id) {
        kanbanNodeService.deleteNode(id);
        return ResponseEntity.noContent().build();
    }

    @ExceptionHandler(InvalidStageException.class)
    public ResponseEntity<Map<String, String>> handleInvalidStageException(InvalidStageException ex) {
        return ResponseEntity.badRequest().body(Map.of("error", ex.getMessage()));
    }
}
