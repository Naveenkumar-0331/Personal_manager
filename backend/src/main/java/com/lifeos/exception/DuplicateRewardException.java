package com.lifeos.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.CONFLICT)
public class DuplicateRewardException extends RuntimeException {
    public DuplicateRewardException(String message) {
        super(message);
    }
}
