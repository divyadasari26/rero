package com.web.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class TestCaseRunResult {
    private Long testCaseId;
    private String input;
    private String expectedOutput;
    private String actualOutput;
    private String status; // ACCEPTED, WRONG_ANSWER, RUNTIME_ERROR, TIME_LIMIT_EXCEEDED, MEMORY_LIMIT_EXCEEDED
    private String errorMessage;
    private String runtime;
}
