package com.web.platform.service;
// Forced recompilation comment
import com.web.platform.entity.Problem;
import com.web.platform.entity.TestCase;
import com.web.platform.repository.ProblemRepository;
import com.web.platform.repository.TestCaseRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.ArrayList;
import java.util.Optional;

@Service
public class ProblemService {

    private final ProblemRepository problemRepository;
    private final TestCaseRepository testCaseRepository;

    public ProblemService(ProblemRepository problemRepository, TestCaseRepository testCaseRepository) {
        this.problemRepository = problemRepository;
        this.testCaseRepository = testCaseRepository;
    }

    public List<Problem> getAllProblems() {
        List<Problem> problems = problemRepository.findAll();
        problems.forEach(this::populateTestCases);
        return problems;
    }

    public Optional<Problem> getProblemById(Long id) {
        Optional<Problem> problem = problemRepository.findById(id);
        problem.ifPresent(this::populateTestCases);
        return problem;
    }

    @Transactional
    public Problem createProblem(Problem problem) {
        Problem saved = problemRepository.save(problem);
        saveTestCases(saved, problem.getVisibleTestCases(), problem.getHiddenTestCases());
        populateTestCases(saved);
        return saved;
    }

    @Transactional
    public Problem updateProblem(Long id, Problem updatedProblem) {
        return problemRepository.findById(id).map(existing -> {
            existing.setTitle(updatedProblem.getTitle());
            existing.setDifficulty(updatedProblem.getDifficulty());
            existing.setTags(updatedProblem.getTags());
            existing.setDescription(updatedProblem.getDescription());
            existing.setConstraints(updatedProblem.getConstraints());
            existing.setSampleInput(updatedProblem.getSampleInput());
            existing.setSampleOutput(updatedProblem.getSampleOutput());
            existing.setExplanation(updatedProblem.getExplanation());
            existing.setHints(updatedProblem.getHints());
            Problem saved = problemRepository.save(existing);
            
            // Overwrite existing test cases
            List<TestCase> oldCases = testCaseRepository.findByProblemId(id);
            testCaseRepository.deleteAll(oldCases);
            
            saveTestCases(saved, updatedProblem.getVisibleTestCases(), updatedProblem.getHiddenTestCases());
            populateTestCases(saved);
            return saved;
        }).orElseThrow(() -> new RuntimeException("Problem not found with id " + id));
    }

    @Transactional
    public void deleteProblem(Long id) {
        problemRepository.deleteById(id);
    }

    private void populateTestCases(Problem problem) {
        List<TestCase> cases = testCaseRepository.findByProblemId(problem.getId());
        List<Map<String, String>> visibleList = new ArrayList<>();
        List<Map<String, String>> hiddenList = new ArrayList<>();

        for (TestCase tc : cases) {
            Map<String, String> m = new HashMap<>();
            m.put("input", tc.getInput() != null ? tc.getInput() : "");
            m.put("output", tc.getExpectedOutput() != null ? tc.getExpectedOutput() : "");
            if (tc.getIsSample() != null && tc.getIsSample()) {
                visibleList.add(m);
            } else {
                hiddenList.add(m);
            }
        }

        ObjectMapper mapper = new ObjectMapper();
        try {
            problem.setVisibleTestCases(mapper.writeValueAsString(visibleList));
            problem.setHiddenTestCases(mapper.writeValueAsString(hiddenList));
        } catch (Exception e) {
            System.err.println("Error serializing test cases to transient JSON: " + e.getMessage());
        }
    }

    private void saveTestCases(Problem problem, String visibleJson, String hiddenJson) {
        ObjectMapper mapper = new ObjectMapper();
        
        // Save visible (sample) test cases
        if (visibleJson != null && !visibleJson.trim().isEmpty()) {
            try {
                List<Map<String, String>> cases = mapper.readValue(
                    visibleJson,
                    new TypeReference<List<Map<String, String>>>() {}
                );
                for (Map<String, String> c : cases) {
                    TestCase tc = new TestCase();
                    tc.setProblem(problem);
                    tc.setInput(c.get("input"));
                    tc.setExpectedOutput(c.get("output"));
                    tc.setIsSample(true);
                    testCaseRepository.save(tc);
                }
            } catch (Exception e) {
                System.err.println("Error parsing visibleTestCases: " + e.getMessage());
            }
        }

        // Save hidden test cases
        if (hiddenJson != null && !hiddenJson.trim().isEmpty()) {
            try {
                List<Map<String, String>> cases = mapper.readValue(
                    hiddenJson,
                    new TypeReference<List<Map<String, String>>>() {}
                );
                for (Map<String, String> c : cases) {
                    TestCase tc = new TestCase();
                    tc.setProblem(problem);
                    tc.setInput(c.get("input"));
                    tc.setExpectedOutput(c.get("output"));
                    tc.setIsSample(false);
                    testCaseRepository.save(tc);
                }
            } catch (Exception e) {
                System.err.println("Error parsing hiddenTestCases: " + e.getMessage());
            }
        }
    }
}
