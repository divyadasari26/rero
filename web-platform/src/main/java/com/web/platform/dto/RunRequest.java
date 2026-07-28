package com.web.platform.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class RunRequest {
    private Long problemId; // null for generic compiler playground workspace run
    private String language;
    private String code;
    private String customInput; // optional input
}
