package com.web.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RunResponse {
    private boolean compiled;
    private String compileErrors;
    private List<TestCaseRunResult> results;
}
