package com.web.platform.service;

import com.web.platform.entity.Contest;
import com.web.platform.repository.ContestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class ContestService {

    private final ContestRepository contestRepository;

    public ContestService(ContestRepository contestRepository) {
        this.contestRepository = contestRepository;
    }

    public List<Contest> getAllContests() {
        return contestRepository.findAll();
    }

    public Optional<Contest> getContestById(Long id) {
        return contestRepository.findById(id);
    }

    @Transactional
    public Contest createContest(Contest contest) {
        return contestRepository.save(contest);
    }

    @Transactional
    public Contest updateContest(Long id, Contest updatedContest) {
        return contestRepository.findById(id).map(existing -> {
            existing.setTitle(updatedContest.getTitle());
            existing.setDescription(updatedContest.getDescription());
            existing.setStartTime(updatedContest.getStartTime());
            existing.setEndTime(updatedContest.getEndTime());
            existing.setProblems(updatedContest.getProblems());
            return contestRepository.save(existing);
        }).orElseThrow(() -> new RuntimeException("Contest not found with id " + id));
    }

    @Transactional
    public void deleteContest(Long id) {
        contestRepository.deleteById(id);
    }
}
