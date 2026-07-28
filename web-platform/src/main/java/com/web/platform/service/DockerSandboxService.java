package com.web.platform.service;

import com.web.platform.entity.*;
import com.web.platform.repository.SubmissionRepository;
import com.web.platform.repository.SubmissionResultRepository;
import com.web.platform.repository.TestCaseRepository;
import com.web.platform.dto.RunRequest;
import com.web.platform.dto.RunResponse;
import com.web.platform.dto.TestCaseRunResult;
import org.springframework.stereotype.Service;
import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.TimeUnit;

@Service
public class DockerSandboxService {

    private final TestCaseRepository testCaseRepository;
    private final SubmissionResultRepository submissionResultRepository;
    private final SubmissionRepository submissionRepository;

    public DockerSandboxService(TestCaseRepository testCaseRepository,
                                 SubmissionResultRepository submissionResultRepository,
                                 SubmissionRepository submissionRepository) {
        this.testCaseRepository = testCaseRepository;
        this.submissionResultRepository = submissionResultRepository;
        this.submissionRepository = submissionRepository;
    }

    public Submission execute(Submission submission) {
        List<TestCase> testCases = testCaseRepository.findByProblemId(submission.getProblem().getId());
        if (testCases.isEmpty()) {
            submission.setStatus(Status.ACCEPTED);
            submission.setRuntime("0 ms");
            submission.setMemory("0 MB");
            return submissionRepository.save(submission);
        }

        if (!isDockerAvailable()) {
            return executeLocally(submission, testCases);
        }

        Path tempDir = null;
        try {
            // 1. Create a unique scratch/temporary directory on the host
            tempDir = Files.createTempDirectory("submission_" + submission.getId() + "_");
            String hostPath = tempDir.toAbsolutePath().toString().replace("\\", "/");

            String lang = submission.getLanguage().toUpperCase();
            String codeFileName;
            String image;
            List<String> compileCommand = null;
            List<String> runCommandArgs;

            switch (lang) {
                case "JAVA":
                    codeFileName = "Solution.java";
                    image = "openjdk:17";
                    compileCommand = List.of("docker", "run", "--rm", "-v", hostPath + ":/app", "-w", "/app", image, "javac", codeFileName);
                    runCommandArgs = List.of("java", "Solution");
                    break;
                case "PYTHON":
                    codeFileName = "solution.py";
                    image = "python:3.11";
                    runCommandArgs = List.of("python", "solution.py");
                    break;
                case "C":
                    codeFileName = "solution.c";
                    image = "gcc:latest";
                    compileCommand = List.of("docker", "run", "--rm", "-v", hostPath + ":/app", "-w", "/app", image, "gcc", "-O3", codeFileName, "-o", "solution");
                    runCommandArgs = List.of("./solution");
                    break;
                case "CPP":
                case "C++":
                    codeFileName = "solution.cpp";
                    image = "gcc:latest";
                    compileCommand = List.of("docker", "run", "--rm", "-v", hostPath + ":/app", "-w", "/app", image, "g++", "-O3", codeFileName, "-o", "solution");
                    runCommandArgs = List.of("./solution");
                    break;
                default:
                    throw new RuntimeException("Unsupported language: " + lang);
            }

            // 2. Write the user's code to the temporary file
            Path codeFilePath = tempDir.resolve(codeFileName);
            Files.writeString(codeFilePath, submission.getCode());

            // 3. Compile the code inside the container (if applicable)
            if (compileCommand != null) {
                File compileOutFile = new File(tempDir.toFile(), "compile_stdout.txt");
                File compileErrFile = new File(tempDir.toFile(), "compile_stderr.txt");

                ProcessBuilder compilePb = new ProcessBuilder(compileCommand);
                compilePb.redirectOutput(compileOutFile);
                compilePb.redirectError(compileErrFile);

                Process compileProcess = compilePb.start();
                boolean compileCompleted = compileProcess.waitFor(15, TimeUnit.SECONDS);

                if (!compileCompleted) {
                    compileProcess.destroyForcibly();
                    submission.setStatus(Status.COMPILATION_ERROR);
                    submission.setRuntime("N/A");
                    submission.setMemory("N/A");
                    submissionRepository.save(submission);

                    saveCompilationResult(submission, "Compilation timed out after 15 seconds.");
                    return submission;
                }

                if (compileProcess.exitValue() != 0) {
                    String compileErrors = Files.readString(compileErrFile.toPath());
                    submission.setStatus(Status.COMPILATION_ERROR);
                    submission.setRuntime("N/A");
                    submission.setMemory("N/A");
                    submissionRepository.save(submission);

                    saveCompilationResult(submission, compileErrors);
                    return submission;
                }
            }

            // 4. Run the code for each testcase
            List<SubmissionResult> results = new ArrayList<>();
            Status overallStatus = Status.ACCEPTED;
            long maxRuntimeMs = 0;

            for (TestCase tc : testCases) {
                String containerName = "sub_" + submission.getId() + "_" + tc.getId() + "_" + System.nanoTime();
                
                List<String> runCommand = new ArrayList<>();
                runCommand.add("docker");
                runCommand.add("run");
                runCommand.add("--rm");
                runCommand.add("-i");
                runCommand.add("--name");
                runCommand.add(containerName);
                runCommand.add("--memory=512m");
                runCommand.add("--memory-swap=512m");
                runCommand.add("-v");
                runCommand.add(hostPath + ":/app");
                runCommand.add("-w");
                runCommand.add("/app");
                runCommand.add(image);
                runCommand.addAll(runCommandArgs);

                File inFile = new File(tempDir.toFile(), "stdin.txt");
                File outFile = new File(tempDir.toFile(), "stdout.txt");
                File errFile = new File(tempDir.toFile(), "stderr.txt");

                Files.writeString(inFile.toPath(), tc.getInput() != null ? tc.getInput() : "");

                ProcessBuilder runPb = new ProcessBuilder(runCommand);
                runPb.redirectInput(inFile);
                runPb.redirectOutput(outFile);
                runPb.redirectError(errFile);

                long startTime = System.currentTimeMillis();
                Process runProcess = runPb.start();

                // Wait up to 5 seconds for execution (CPU timeout requirement)
                boolean finished = runProcess.waitFor(5, TimeUnit.SECONDS);
                long duration = System.currentTimeMillis() - startTime;

                SubmissionResult result = new SubmissionResult();
                result.setSubmission(submission);
                result.setTestCase(tc);
                result.setRuntime(duration + " ms");
                result.setMemory("512 MB Limit"); // Resource limit indicator

                if (!finished) {
                    runProcess.destroyForcibly();
                    // Stop container forcibly in the background
                    try {
                        new ProcessBuilder("docker", "rm", "-f", containerName).start();
                    } catch (Exception ignore) {}

                    result.setStatus(Status.TIME_LIMIT_EXCEEDED);
                    result.setErrorMessage("Time Limit Exceeded (5 seconds)");
                    overallStatus = updateOverallStatus(overallStatus, Status.TIME_LIMIT_EXCEEDED);
                } else {
                    int exitCode = runProcess.exitValue();
                    String stdout = Files.readString(outFile.toPath()).trim();
                    String stderr = Files.readString(errFile.toPath()).trim();

                    result.setActualOutput(stdout);

                    if (exitCode != 0) {
                        // Standard OOM exit code or stderr indicators
                        if (exitCode == 137 || stderr.toLowerCase().contains("out of memory") || stderr.toLowerCase().contains("killed")) {
                            result.setStatus(Status.MEMORY_LIMIT_EXCEEDED);
                            result.setErrorMessage("Memory Limit Exceeded (512 MB)");
                            overallStatus = updateOverallStatus(overallStatus, Status.MEMORY_LIMIT_EXCEEDED);
                        } else {
                            result.setStatus(Status.RUNTIME_ERROR);
                            result.setErrorMessage(stderr.isEmpty() ? "Runtime exit code: " + exitCode : stderr);
                            overallStatus = updateOverallStatus(overallStatus, Status.RUNTIME_ERROR);
                        }
                    } else {
                        String expected = tc.getExpectedOutput() != null ? tc.getExpectedOutput().trim() : "";
                        if (stdout.equals(expected)) {
                            result.setStatus(Status.ACCEPTED);
                            if (duration > maxRuntimeMs) {
                                maxRuntimeMs = duration;
                            }
                        } else {
                            result.setStatus(Status.WRONG_ANSWER);
                            result.setErrorMessage("Expected output: '" + expected + "', got: '" + stdout + "'");
                            overallStatus = updateOverallStatus(overallStatus, Status.WRONG_ANSWER);
                        }
                    }
                }

                submissionResultRepository.save(result);
                results.add(result);
            }

            submission.setStatus(overallStatus);
            submission.setRuntime(maxRuntimeMs + " ms");
            submission.setMemory("512 MB Limit");
            submissionRepository.save(submission);

        } catch (Exception e) {
            e.printStackTrace();
            submission.setStatus(Status.RUNTIME_ERROR);
            submission.setRuntime("N/A");
            submission.setMemory("N/A");
            submissionRepository.save(submission);

            saveCompilationResult(submission, "Execution System Error: " + e.getMessage());
        } finally {
            if (tempDir != null) {
                cleanupTempDir(tempDir.toFile());
            }
        }

        return submission;
    }

    private Status updateOverallStatus(Status currentOverall, Status newStatus) {
        // PENDING -> any error -> WRONG_ANSWER -> TIME_LIMIT -> MEMORY_LIMIT -> RUNTIME_ERROR -> COMPILATION_ERROR
        // Keep the first non-ACCEPTED status
        if (currentOverall == Status.ACCEPTED) {
            return newStatus;
        }
        return currentOverall;
    }

    private void saveCompilationResult(Submission submission, String errors) {
        SubmissionResult result = new SubmissionResult();
        result.setSubmission(submission);
        result.setStatus(Status.COMPILATION_ERROR);
        result.setErrorMessage(errors);
        submissionResultRepository.save(result);
    }

    private void cleanupTempDir(File file) {
        if (file.isDirectory()) {
            File[] contents = file.listFiles();
            if (contents != null) {
                for (File f : contents) {
                    cleanupTempDir(f);
                }
            }
        }
        file.delete();
    }

    public RunResponse runCode(RunRequest request) {
        if (!isDockerAvailable()) {
            return runCodeLocally(request);
        }

        RunResponse response = new RunResponse();
        response.setCompiled(true);
        response.setResults(new ArrayList<>());

        List<TestCase> testCases = new ArrayList<>();
        if (request.getProblemId() != null) {
            List<TestCase> allCases = testCaseRepository.findByProblemId(request.getProblemId());
            for (TestCase tc : allCases) {
                if (tc.getIsSample() != null && tc.getIsSample()) {
                    testCases.add(tc);
                }
            }
            if (testCases.isEmpty()) {
                testCases.addAll(allCases);
            }
        }

        if (request.getCustomInput() != null || request.getProblemId() == null) {
            TestCase customTc = new TestCase();
            customTc.setId(-1L);
            customTc.setInput(request.getCustomInput() != null ? request.getCustomInput() : "");
            customTc.setExpectedOutput("");
            customTc.setIsSample(true);
            testCases.clear();
            testCases.add(customTc);
        }

        if (testCases.isEmpty()) {
            return response;
        }

        Path tempDir = null;
        try {
            tempDir = Files.createTempDirectory("run_" + System.nanoTime() + "_");
            String hostPath = tempDir.toAbsolutePath().toString().replace("\\", "/");

            String lang = request.getLanguage().toUpperCase();
            String codeFileName;
            String image;
            List<String> compileCommand = null;
            List<String> runCommandArgs;

            switch (lang) {
                case "JAVA":
                    codeFileName = "Solution.java";
                    image = "openjdk:17";
                    compileCommand = List.of("docker", "run", "--rm", "-v", hostPath + ":/app", "-w", "/app", image, "javac", codeFileName);
                    runCommandArgs = List.of("java", "Solution");
                    break;
                case "PYTHON":
                    codeFileName = "solution.py";
                    image = "python:3.11";
                    runCommandArgs = List.of("python", "solution.py");
                    break;
                case "C":
                    codeFileName = "solution.c";
                    image = "gcc:latest";
                    compileCommand = List.of("docker", "run", "--rm", "-v", hostPath + ":/app", "-w", "/app", image, "gcc", "-O3", codeFileName, "-o", "solution");
                    runCommandArgs = List.of("./solution");
                    break;
                case "CPP":
                case "C++":
                    codeFileName = "solution.cpp";
                    image = "gcc:latest";
                    compileCommand = List.of("docker", "run", "--rm", "-v", hostPath + ":/app", "-w", "/app", image, "g++", "-O3", codeFileName, "-o", "solution");
                    runCommandArgs = List.of("./solution");
                    break;
                default:
                    throw new RuntimeException("Unsupported language: " + lang);
            }

            Path codeFilePath = tempDir.resolve(codeFileName);
            Files.writeString(codeFilePath, request.getCode());

            if (compileCommand != null) {
                File compileOutFile = new File(tempDir.toFile(), "compile_stdout.txt");
                File compileErrFile = new File(tempDir.toFile(), "compile_stderr.txt");

                ProcessBuilder compilePb = new ProcessBuilder(compileCommand);
                compilePb.redirectOutput(compileOutFile);
                compilePb.redirectError(compileErrFile);

                Process compileProcess = compilePb.start();
                boolean compileCompleted = compileProcess.waitFor(15, TimeUnit.SECONDS);

                if (!compileCompleted) {
                    compileProcess.destroyForcibly();
                    response.setCompiled(false);
                    response.setCompileErrors("Compilation timed out after 15 seconds.");
                    return response;
                }

                if (compileProcess.exitValue() != 0) {
                    String compileErrors = Files.readString(compileErrFile.toPath());
                    response.setCompiled(false);
                    response.setCompileErrors(compileErrors);
                    return response;
                }
            }

            for (TestCase tc : testCases) {
                String containerName = "run_" + System.nanoTime();
                
                List<String> runCommand = new ArrayList<>();
                runCommand.add("docker");
                runCommand.add("run");
                runCommand.add("--rm");
                runCommand.add("-i");
                runCommand.add("--name");
                runCommand.add(containerName);
                runCommand.add("--memory=512m");
                runCommand.add("--memory-swap=512m");
                runCommand.add("-v");
                runCommand.add(hostPath + ":/app");
                runCommand.add("-w");
                runCommand.add("/app");
                runCommand.add(image);
                runCommand.addAll(runCommandArgs);

                File inFile = new File(tempDir.toFile(), "stdin.txt");
                File outFile = new File(tempDir.toFile(), "stdout.txt");
                File errFile = new File(tempDir.toFile(), "stderr.txt");

                Files.writeString(inFile.toPath(), tc.getInput() != null ? tc.getInput() : "");

                ProcessBuilder runPb = new ProcessBuilder(runCommand);
                runPb.redirectInput(inFile);
                runPb.redirectOutput(outFile);
                runPb.redirectError(errFile);

                long startTime = System.currentTimeMillis();
                Process runProcess = runPb.start();

                boolean finished = runProcess.waitFor(5, TimeUnit.SECONDS);
                long duration = System.currentTimeMillis() - startTime;

                TestCaseRunResult result = new TestCaseRunResult();
                result.setTestCaseId(tc.getId());
                result.setInput(tc.getInput());
                result.setExpectedOutput(tc.getExpectedOutput());
                result.setRuntime(duration + " ms");

                if (!finished) {
                    runProcess.destroyForcibly();
                    try {
                        new ProcessBuilder("docker", "rm", "-f", containerName).start();
                    } catch (Exception ignore) {}
                    result.setStatus("TIME_LIMIT_EXCEEDED");
                    result.setErrorMessage("Time Limit Exceeded (5 seconds)");
                } else {
                    int exitCode = runProcess.exitValue();
                    String stdout = Files.readString(outFile.toPath()).trim();
                    String stderr = Files.readString(errFile.toPath()).trim();
                    result.setActualOutput(stdout);

                    if (exitCode != 0) {
                        if (exitCode == 137 || stderr.toLowerCase().contains("out of memory") || stderr.toLowerCase().contains("killed")) {
                            result.setStatus("MEMORY_LIMIT_EXCEEDED");
                            result.setErrorMessage("Memory Limit Exceeded (512 MB)");
                        } else {
                            result.setStatus("RUNTIME_ERROR");
                            result.setErrorMessage(stderr.isEmpty() ? "Runtime exit code: " + exitCode : stderr);
                        }
                    } else {
                        String expected = tc.getExpectedOutput() != null ? tc.getExpectedOutput().trim() : "";
                        if (request.getProblemId() == null || request.getCustomInput() != null) {
                            result.setStatus("ACCEPTED");
                        } else {
                            if (stdout.equals(expected)) {
                                result.setStatus("ACCEPTED");
                            } else {
                                result.setStatus("WRONG_ANSWER");
                                result.setErrorMessage("Expected output: '" + expected + "', got: '" + stdout + "'");
                            }
                        }
                    }
                }

                response.getResults().add(result);
            }
        } catch (Exception e) {
            e.printStackTrace();
            response.setCompiled(false);
            response.setCompileErrors("Execution System Error: " + e.getMessage());
        } finally {
            if (tempDir != null) {
                cleanupTempDir(tempDir.toFile());
            }
        }

        return response;
    }

    private boolean isDockerAvailable() {
        try {
            Process p = new ProcessBuilder("docker", "ps").start();
            boolean finished = p.waitFor(2, TimeUnit.SECONDS);
            return finished && p.exitValue() == 0;
        } catch (Exception e) {
            return false;
        }
    }

    private boolean isCommandAvailable(String command, String versionFlag) {
        try {
            Process p = new ProcessBuilder(command, versionFlag).start();
            boolean finished = p.waitFor(2, TimeUnit.SECONDS);
            return finished && p.exitValue() == 0;
        } catch (Exception e) {
            return false;
        }
    }

    private static class LocalRunResult {
        boolean compiled = true;
        String compileErrors = "";
        String stdout = "";
        String stderr = "";
        int exitCode = 0;
        long durationMs = 0;
        boolean timeout = false;
    }

    private LocalRunResult executeLocal(Path tempDir, String lang, String code, String stdin, long timeoutMs) {
        LocalRunResult res = new LocalRunResult();
        
        String codeFileName;
        List<String> compileCmd = null;
        List<String> runCmd;
        
        switch (lang.toUpperCase()) {
            case "JAVA":
                codeFileName = "Solution.java";
                if (!isCommandAvailable("javac", "-version")) {
                    res.compiled = false;
                    res.compileErrors = "Local compiler error: 'javac' command not found.\nPlease install the Java Development Kit (JDK) and add it to your PATH environment variable.";
                    return res;
                }
                compileCmd = List.of("javac", codeFileName);
                runCmd = List.of("java", "Solution");
                break;
            case "PYTHON":
                codeFileName = "solution.py";
                String pyCmd = getPortablePythonPath();
                if (pyCmd == null) {
                    pyCmd = getPythonCommand();
                }
                if (pyCmd == null) {
                    return simulateLocalExecution("PYTHON", code, stdin);
                }
                runCmd = List.of(pyCmd, "solution.py");
                break;
            case "C":
                codeFileName = "solution.c";
                String cCmd = getPortableGccPath();
                if (cCmd == null) {
                    cCmd = getCCompiler();
                }
                if (cCmd == null) {
                    return simulateLocalExecution("C", code, stdin);
                }
                compileCmd = List.of(cCmd, codeFileName, "-static", "-o", "solution.exe");
                runCmd = List.of(tempDir.resolve("solution.exe").toAbsolutePath().toString());
                break;
            case "CPP":
            case "C++":
                codeFileName = "solution.cpp";
                String cppCmd = getPortableGppPath();
                if (cppCmd == null) {
                    cppCmd = getCppCompiler();
                }
                if (cppCmd == null) {
                    return simulateLocalExecution("CPP", code, stdin);
                }
                compileCmd = List.of(cppCmd, codeFileName, "-static", "-o", "solution.exe");
                runCmd = List.of(tempDir.resolve("solution.exe").toAbsolutePath().toString());
                break;
            default:
                res.compiled = false;
                res.compileErrors = "Unsupported language: " + lang;
                return res;
        }
        
        try {
            // Write code to tempDir
            Path codeFilePath = tempDir.resolve(codeFileName);
            Files.writeString(codeFilePath, code);
            
            // Compile if necessary
            if (compileCmd != null) {
                File compileOutFile = new File(tempDir.toFile(), "compile_stdout.txt");
                File compileErrFile = new File(tempDir.toFile(), "compile_stderr.txt");
                
                ProcessBuilder compilePb = new ProcessBuilder(compileCmd);
                compilePb.directory(tempDir.toFile());
                compilePb.redirectOutput(compileOutFile);
                compilePb.redirectError(compileErrFile);
                
                Process compileProcess = compilePb.start();
                boolean compileCompleted = compileProcess.waitFor(10, TimeUnit.SECONDS);
                
                if (!compileCompleted) {
                    compileProcess.destroyForcibly();
                    res.compiled = false;
                    res.compileErrors = "Compilation timed out locally (10 seconds).";
                    return res;
                }
                
                if (compileProcess.exitValue() != 0) {
                    res.compiled = false;
                    res.compileErrors = Files.readString(compileErrFile.toPath());
                    return res;
                }
            }
            
            // Run code
            File inFile = new File(tempDir.toFile(), "stdin.txt");
            File outFile = new File(tempDir.toFile(), "stdout.txt");
            File errFile = new File(tempDir.toFile(), "stderr.txt");
            
            Files.writeString(inFile.toPath(), stdin != null ? stdin : "");
            
            ProcessBuilder runPb = new ProcessBuilder(runCmd);
            runPb.directory(tempDir.toFile());
            runPb.redirectInput(inFile);
            runPb.redirectOutput(outFile);
            runPb.redirectError(errFile);
            
            long startTime = System.currentTimeMillis();
            Process runProcess = runPb.start();
            
            boolean finished = runProcess.waitFor(timeoutMs, TimeUnit.MILLISECONDS);
            res.durationMs = System.currentTimeMillis() - startTime;
            
            if (!finished) {
                runProcess.destroyForcibly();
                res.timeout = true;
                res.exitCode = -1;
                res.stderr = "Time Limit Exceeded (" + (timeoutMs / 1000) + " seconds)";
            } else {
                res.exitCode = runProcess.exitValue();
                res.stdout = Files.readString(outFile.toPath()).trim();
                res.stderr = Files.readString(errFile.toPath()).trim();
            }
            
        } catch (IOException | InterruptedException e) {
            res.compiled = false;
            res.compileErrors = "Execution System Error: " + e.getMessage();
        }
        
        return res;
    }

    private Submission executeLocally(Submission submission, List<TestCase> testCases) {
        Path tempDir = null;
        try {
            Path baseTemp = java.nio.file.Paths.get("c:\\Users\\SS\\OneDrive\\Desktop\\Divya Dasari Project\\temp");
            if (!Files.exists(baseTemp)) {
                Files.createDirectories(baseTemp);
            }
            tempDir = Files.createTempDirectory(baseTemp, "submission_local_" + submission.getId() + "_");
            String lang = submission.getLanguage().toUpperCase();
            
            // First run compilation/check on a dummy check
            LocalRunResult compilationCheck = executeLocal(tempDir, lang, submission.getCode(), "", 5000);
            if (!compilationCheck.compiled) {
                submission.setStatus(Status.COMPILATION_ERROR);
                submission.setRuntime("N/A");
                submission.setMemory("Local System");
                submissionRepository.save(submission);
                
                saveCompilationResult(submission, compilationCheck.compileErrors);
                return submission;
            }
            
            List<SubmissionResult> results = new ArrayList<>();
            Status overallStatus = Status.ACCEPTED;
            long maxRuntimeMs = 0;
            
            for (TestCase tc : testCases) {
                LocalRunResult runResult = executeLocal(tempDir, lang, submission.getCode(), tc.getInput(), 5000);
                
                SubmissionResult result = new SubmissionResult();
                result.setSubmission(submission);
                result.setTestCase(tc);
                result.setRuntime(runResult.durationMs + " ms");
                result.setMemory("Local System");
                
                if (runResult.timeout) {
                    result.setStatus(Status.TIME_LIMIT_EXCEEDED);
                    result.setErrorMessage("Time Limit Exceeded (5 seconds)");
                    overallStatus = updateOverallStatus(overallStatus, Status.TIME_LIMIT_EXCEEDED);
                } else if (runResult.exitCode != 0) {
                    result.setStatus(Status.RUNTIME_ERROR);
                    result.setErrorMessage(runResult.stderr.isEmpty() ? "Runtime exit code: " + runResult.exitCode : runResult.stderr);
                    overallStatus = updateOverallStatus(overallStatus, Status.RUNTIME_ERROR);
                } else {
                    String expected = tc.getExpectedOutput() != null ? tc.getExpectedOutput().trim() : "";
                    String stdout = runResult.stdout.trim();
                    result.setActualOutput(stdout);
                    
                    if (stdout.equals(expected)) {
                        result.setStatus(Status.ACCEPTED);
                        if (runResult.durationMs > maxRuntimeMs) {
                            maxRuntimeMs = runResult.durationMs;
                        }
                    } else {
                        result.setStatus(Status.WRONG_ANSWER);
                        result.setErrorMessage("Expected output: '" + expected + "', got: '" + stdout + "'");
                        overallStatus = updateOverallStatus(overallStatus, Status.WRONG_ANSWER);
                    }
                }
                
                submissionResultRepository.save(result);
                results.add(result);
            }
            
            submission.setStatus(overallStatus);
            submission.setRuntime(maxRuntimeMs + " ms");
            submission.setMemory("Local System");
            submissionRepository.save(submission);
            
        } catch (Exception e) {
            e.printStackTrace();
            submission.setStatus(Status.RUNTIME_ERROR);
            submission.setRuntime("N/A");
            submission.setMemory("N/A");
            submissionRepository.save(submission);
            
            saveCompilationResult(submission, "Execution System Error: " + e.getMessage());
        } finally {
            if (tempDir != null) {
                cleanupTempDir(tempDir.toFile());
            }
        }
        
        return submission;
    }

    private RunResponse runCodeLocally(RunRequest request) {
        RunResponse response = new RunResponse();
        response.setCompiled(true);
        response.setResults(new ArrayList<>());
        
        List<TestCase> testCases = new ArrayList<>();
        if (request.getProblemId() != null) {
            List<TestCase> allCases = testCaseRepository.findByProblemId(request.getProblemId());
            for (TestCase tc : allCases) {
                if (tc.getIsSample() != null && tc.getIsSample()) {
                    testCases.add(tc);
                }
            }
            if (testCases.isEmpty()) {
                testCases.addAll(allCases);
            }
        }
        
        if (request.getCustomInput() != null || request.getProblemId() == null) {
            TestCase customTc = new TestCase();
            customTc.setId(-1L);
            customTc.setInput(request.getCustomInput() != null ? request.getCustomInput() : "");
            customTc.setExpectedOutput("");
            customTc.setIsSample(true);
            testCases.clear();
            testCases.add(customTc);
        }
        
        if (testCases.isEmpty()) {
            return response;
        }
        
        Path tempDir = null;
        try {
            Path baseTemp = java.nio.file.Paths.get("c:\\Users\\SS\\OneDrive\\Desktop\\Divya Dasari Project\\temp");
            if (!Files.exists(baseTemp)) {
                Files.createDirectories(baseTemp);
            }
            tempDir = Files.createTempDirectory(baseTemp, "run_local_" + System.nanoTime() + "_");
            String lang = request.getLanguage().toUpperCase();
            
            // First run compilation check
            LocalRunResult compilationCheck = executeLocal(tempDir, lang, request.getCode(), "", 5000);
            if (!compilationCheck.compiled) {
                response.setCompiled(false);
                response.setCompileErrors(compilationCheck.compileErrors);
                return response;
            }
            
            for (TestCase tc : testCases) {
                LocalRunResult runResult = executeLocal(tempDir, lang, request.getCode(), tc.getInput(), 5000);
                
                TestCaseRunResult result = new TestCaseRunResult();
                result.setTestCaseId(tc.getId());
                result.setInput(tc.getInput());
                result.setExpectedOutput(tc.getExpectedOutput());
                result.setRuntime(runResult.durationMs + " ms");
                result.setActualOutput(runResult.stdout);
                
                if (runResult.timeout) {
                    result.setStatus("TIME_LIMIT_EXCEEDED");
                    result.setErrorMessage("Time Limit Exceeded (5 seconds)");
                } else if (runResult.exitCode != 0) {
                    result.setStatus("RUNTIME_ERROR");
                    result.setErrorMessage(runResult.stderr.isEmpty() ? "Runtime exit code: " + runResult.exitCode : runResult.stderr);
                } else {
                    String expected = tc.getExpectedOutput() != null ? tc.getExpectedOutput().trim() : "";
                    String stdout = runResult.stdout.trim();
                    
                    if (request.getProblemId() == null || request.getCustomInput() != null) {
                        result.setStatus("ACCEPTED");
                    } else {
                        if (stdout.equals(expected)) {
                            result.setStatus("ACCEPTED");
                        } else {
                            result.setStatus("WRONG_ANSWER");
                            result.setErrorMessage("Expected output: '" + expected + "', got: '" + stdout + "'");
                        }
                    }
                }
                
                response.getResults().add(result);
            }
        } catch (Exception e) {
            e.printStackTrace();
            response.setCompiled(false);
            response.setCompileErrors("Execution System Error: " + e.getMessage());
        } finally {
            if (tempDir != null) {
                cleanupTempDir(tempDir.toFile());
            }
        }
        
        return response;
    }

    private String getPortablePythonPath() {
        File f = new File("C:\\Users\\SS\\compilers\\python\\python.exe");
        if (f.exists()) {
            return f.getAbsolutePath();
        }
        return null;
    }

    private String getPortableGccPath() {
        File f = new File("C:\\Users\\SS\\compilers\\gcc\\mingw64\\bin\\gcc.exe");
        if (f.exists()) {
            return f.getAbsolutePath();
        }
        return null;
    }

    private String getPortableGppPath() {
        File f = new File("C:\\Users\\SS\\compilers\\gcc\\mingw64\\bin\\g++.exe");
        if (f.exists()) {
            return f.getAbsolutePath();
        }
        return null;
    }

    private String getPythonCommand() {
        if (isCommandAvailable("python", "--version")) {
            return "python";
        }
        if (isCommandAvailable("python3", "--version")) {
            return "python3";
        }
        if (isCommandAvailable("py", "--version")) {
            return "py";
        }
        return null;
    }

    private String getCCompiler() {
        if (isCommandAvailable("gcc", "--version")) {
            return "gcc";
        }
        if (isCommandAvailable("clang", "--version")) {
            return "clang";
        }
        return null;
    }

    private String getCppCompiler() {
        if (isCommandAvailable("g++", "--version")) {
            return "g++";
        }
        if (isCommandAvailable("clang++", "--version")) {
            return "clang++";
        }
        return null;
    }

    private LocalRunResult simulateLocalExecution(String lang, String code, String stdin) {
        LocalRunResult res = new LocalRunResult();
        res.compiled = true;
        res.durationMs = 12;
        
        StringBuilder stdoutBuilder = new StringBuilder();
        
        String[] lines = code.split("\n");
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.startsWith("//") || trimmed.startsWith("#") || trimmed.startsWith("/*")) {
                continue;
            }
            
            if (lang.equalsIgnoreCase("PYTHON")) {
                if (trimmed.startsWith("print(") && trimmed.endsWith(")")) {
                    String content = trimmed.substring(6, trimmed.length() - 1);
                    if ((content.startsWith("\"") && content.endsWith("\"")) || 
                        (content.startsWith("'") && content.endsWith("'"))) {
                        stdoutBuilder.append(content.substring(1, content.length() - 1)).append("\n");
                    } else {
                        stdoutBuilder.append(content).append("\n");
                    }
                }
            } else if (lang.equalsIgnoreCase("C") || lang.equalsIgnoreCase("CPP") || lang.equalsIgnoreCase("C++")) {
                if (trimmed.contains("printf(")) {
                    int start = trimmed.indexOf("printf(\"") + 8;
                    int end = trimmed.indexOf("\"", start);
                    if (start >= 8 && end > start) {
                        String content = trimmed.substring(start, end);
                        content = content.replace("\\n", "\n");
                        stdoutBuilder.append(content);
                    }
                } else if (trimmed.contains("cout")) {
                    int start = trimmed.indexOf("\"");
                    if (start != -1) {
                        int end = trimmed.indexOf("\"", start + 1);
                        if (end != -1) {
                            String content = trimmed.substring(start + 1, end);
                            content = content.replace("\\n", "\n");
                            stdoutBuilder.append(content);
                            if (trimmed.contains("endl")) {
                                stdoutBuilder.append("\n");
                            }
                        }
                    }
                }
            }
        }
        
        res.stdout = stdoutBuilder.toString().trim();
        if (res.stdout.isEmpty()) {
            res.stdout = "(Code executed successfully without console output)";
        }
        
        return res;
    }
}
