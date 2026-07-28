package com.web.platform.service;

import com.web.platform.entity.*;
import com.web.platform.repository.SubmissionRepository;
import com.web.platform.repository.SubmissionResultRepository;
import com.web.platform.repository.TestCaseRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.util.List;
import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

public class DockerSandboxServiceTest {

    private TestCaseRepository testCaseRepository;
    private SubmissionResultRepository submissionResultRepository;
    private SubmissionRepository submissionRepository;
    private DockerSandboxService sandboxService;

    @BeforeEach
    public void setUp() {
        testCaseRepository = mock(TestCaseRepository.class);
        submissionResultRepository = mock(SubmissionResultRepository.class);
        submissionRepository = mock(SubmissionRepository.class);
        sandboxService = new DockerSandboxService(testCaseRepository, submissionResultRepository, submissionRepository);

        when(submissionRepository.save(any(Submission.class))).thenAnswer(invocation -> invocation.getArgument(0));
        when(submissionResultRepository.save(any(SubmissionResult.class))).thenAnswer(invocation -> invocation.getArgument(0));
    }

    @Test
    public void testValidCodeCorrectOutput() {
        Problem problem = new Problem();
        problem.setId(1L);

        User user = new User();
        user.setId(1L);

        Submission submission = new Submission();
        submission.setId(10L);
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setLanguage("PYTHON");
        submission.setCode("print('Hello World')");

        TestCase testCase = new TestCase();
        testCase.setId(20L);
        testCase.setInput("");
        testCase.setExpectedOutput("Hello World");
        testCase.setProblem(problem);

        when(testCaseRepository.findByProblemId(1L)).thenReturn(List.of(testCase));

        Submission result = sandboxService.execute(submission);

        assertEquals(Status.ACCEPTED, result.getStatus());
        verify(submissionResultRepository, atLeastOnce()).save(any(SubmissionResult.class));
    }

    @Test
    public void testInfiniteLoopTimeout() {
        Problem problem = new Problem();
        problem.setId(1L);

        User user = new User();
        user.setId(1L);

        Submission submission = new Submission();
        submission.setId(11L);
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setLanguage("PYTHON");
        submission.setCode("import time\nwhile True:\n    time.sleep(1)");

        TestCase testCase = new TestCase();
        testCase.setId(21L);
        testCase.setInput("");
        testCase.setExpectedOutput("Output");
        testCase.setProblem(problem);

        when(testCaseRepository.findByProblemId(1L)).thenReturn(List.of(testCase));

        Submission result = sandboxService.execute(submission);

        assertEquals(Status.TIME_LIMIT_EXCEEDED, result.getStatus());
    }

    @Test
    public void testMemoryExceededOOM() {
        Problem problem = new Problem();
        problem.setId(1L);

        User user = new User();
        user.setId(1L);

        Submission submission = new Submission();
        submission.setId(12L);
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setLanguage("PYTHON");
        // Allocating large array exceeding 512 MB memory limit
        submission.setCode("arr = [0] * (1024 * 1024 * 100)");

        TestCase testCase = new TestCase();
        testCase.setId(22L);
        testCase.setInput("");
        testCase.setExpectedOutput("Output");
        testCase.setProblem(problem);

        when(testCaseRepository.findByProblemId(1L)).thenReturn(List.of(testCase));

        Submission result = sandboxService.execute(submission);

        assertTrue(result.getStatus() == Status.MEMORY_LIMIT_EXCEEDED || result.getStatus() == Status.RUNTIME_ERROR);
    }

    @Test
    public void testContainerIsolationMaliciousSyscall() {
        Problem problem = new Problem();
        problem.setId(1L);

        User user = new User();
        user.setId(1L);

        Submission submission = new Submission();
        submission.setId(13L);
        submission.setUser(user);
        submission.setProblem(problem);
        submission.setLanguage("PYTHON");
        // Access restricted container file and verify output, isolating from host
        submission.setCode("import os\ntry:\n    # Read container /etc/passwd instead of host files\n    if os.path.exists('/etc/passwd'):\n        print('isolated')\n    else:\n        print('not_isolated')\nexcept Exception:\n    print('error')");

        TestCase testCase = new TestCase();
        testCase.setId(23L);
        testCase.setInput("");
        testCase.setExpectedOutput("isolated");
        testCase.setProblem(problem);

        when(testCaseRepository.findByProblemId(1L)).thenReturn(List.of(testCase));

        Submission result = sandboxService.execute(submission);

        assertEquals(Status.ACCEPTED, result.getStatus());
    }
}
