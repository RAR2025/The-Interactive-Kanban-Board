package com.kanban.exception;

public class InvalidStageException extends RuntimeException {
    public InvalidStageException(String message) {
        super(message);
    }
}
