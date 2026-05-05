package com.kanban.model;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "nodes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class KanbanNode {
    @Id
    private String id;
    
    private String lines;
    
    private int stage;
}
