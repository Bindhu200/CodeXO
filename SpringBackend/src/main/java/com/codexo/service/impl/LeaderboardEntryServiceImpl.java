package com.codexo.service.impl;

import com.codexo.dto.LeaderboardEntryDto;
import com.codexo.entity.LeaderboardEntry;
import com.codexo.entity.Submission;
import com.codexo.entity.User;
import com.codexo.exception.ResourceNotFoundException;
import com.codexo.repository.LeaderboardEntryRepository;
import com.codexo.repository.SubmissionRepository;
import com.codexo.repository.UserRepository;
import com.codexo.service.LeaderboardEntryService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class LeaderboardEntryServiceImpl implements LeaderboardEntryService {

    private final LeaderboardEntryRepository leaderboardRepository;
    private final UserRepository userRepository;
    private final SubmissionRepository submissionRepository;

    public LeaderboardEntryServiceImpl(LeaderboardEntryRepository leaderboardRepository, 
                                       UserRepository userRepository,
                                       SubmissionRepository submissionRepository) {
        this.leaderboardRepository = leaderboardRepository;
        this.userRepository = userRepository;
        this.submissionRepository = submissionRepository;
    }

    private boolean isAdminUser(User user) {
        if (user == null) return false;
        
        if (user.getRole() != null && user.getRole().toString().equalsIgnoreCase("ADMIN")) {
            return true;
        }

        if (user.getUsername() != null && user.getUsername().equalsIgnoreCase("admin")) {
            return true;
        }

        return false;
    }

    @Override
    @Transactional(readOnly = true)
    public List<LeaderboardEntryDto> getGlobalLeaderboard(String sortBy) {
        List<LeaderboardEntry> existingEntries = leaderboardRepository.findAllByOrderByTotalScoreDescProblemsSolvedDesc();
        Set<Long> usersWithEntries = existingEntries.stream()
                .map(e -> e.getUser().getId())
                .collect(Collectors.toSet());

        List<User> allUsers = userRepository.findAll();
        List<LeaderboardEntryDto> result = new ArrayList<>();

        for (LeaderboardEntry entry : existingEntries) {
            if (!isAdminUser(entry.getUser())) {
                result.add(mapToDto(entry));
            }
        }

        for (User user : allUsers) {
            if (!isAdminUser(user) && !usersWithEntries.contains(user.getId())) {
                LeaderboardEntryDto dummy = new LeaderboardEntryDto();
                dummy.setUserId(user.getId());
                dummy.setUsername(user.getUsername());
                dummy.setProblemsSolved(0);
                dummy.setEasySolved(0);
                dummy.setMediumSolved(0);
                dummy.setHardSolved(0);
                dummy.setAcceptanceRate(0.0);
                dummy.setTotalScore(0.0);
                dummy.setMostUsedLanguage("N/A");
                dummy.setAvgExecutionTime(0.0);
                dummy.setAvgMemoryUsed(0.0);
                dummy.setUpdatedAt(LocalDateTime.now());
                result.add(dummy);
            }
        }

        result.sort(new Comparator<LeaderboardEntryDto>() {
            @Override
            public int compare(LeaderboardEntryDto a, LeaderboardEntryDto b) {
                if ("problemsSolved".equalsIgnoreCase(sortBy)) {
                    int countCompare = Integer.compare(b.getProblemsSolved(), a.getProblemsSolved());
                    if (countCompare != 0) return countCompare;
                    return Double.compare(b.getTotalScore(), a.getTotalScore());
                } else {
                    int scoreCompare = Double.compare(b.getTotalScore(), a.getTotalScore());
                    if (scoreCompare != 0) return scoreCompare;
                    return Integer.compare(b.getProblemsSolved(), a.getProblemsSolved());
                }
            }
        });

        for (int i = 0; i < result.size(); i++) {
            result.get(i).setCurrentRank(i + 1);
        }

        return result;
    }

    @Override
    @Transactional(readOnly = true)
    public LeaderboardEntryDto getUserRank(Long userId) {
        List<LeaderboardEntryDto> leaderboard = getGlobalLeaderboard(null);
        
        return leaderboard.stream()
                .filter(dto -> dto.getUserId().equals(userId))
                .findFirst()
                .orElseThrow(() -> new ResourceNotFoundException("Leaderboard records not found for user id: " + userId));
    }

    @Override
    @Transactional
    public void updatePlayerStats(Long userId, boolean isSuccessfulSubmission, double problemScore) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found with id: " + userId));

        if (isAdminUser(user)) {
            return;
        }

        LeaderboardEntry entry = leaderboardRepository.findByUserId(userId)
                .orElseGet(() -> {
                    LeaderboardEntry newEntry = new LeaderboardEntry();
                    newEntry.setUser(user);
                    newEntry.setProblemsSolved(0);
                    newEntry.setEasySolved(0);
                    newEntry.setMediumSolved(0);
                    newEntry.setHardSolved(0);
                    newEntry.setAcceptanceRate(0.0);
                    newEntry.setTotalScore(0.0);
                    newEntry.setCurrentRank(0);
                    return newEntry;
                });

        calculateMetricsFromSubmissions(entry, userId);
        entry.setUpdatedAt(LocalDateTime.now());
        leaderboardRepository.save(entry);
        
        recalculateAndSaveRanks();
    }

    private void calculateMetricsFromSubmissions(LeaderboardEntry entry, Long userId) {
        List<Submission> userSubmissions = submissionRepository.findByUserId(userId);
        
        if (userSubmissions.isEmpty()) {
            entry.setProblemsSolved(0);
            entry.setEasySolved(0);
            entry.setMediumSolved(0);
            entry.setHardSolved(0);
            entry.setAcceptanceRate(0.0);
            entry.setAvgExecutionTime(0.0);
            entry.setAvgMemoryUsed(0.0);
            entry.setMostUsedLanguage("N/A");
            return;
        }

        long totalSubmissions = userSubmissions.size();

        List<Submission> acceptedSubmissions = userSubmissions.stream()
                .filter(s -> s.getStatus() != null && 
                        (s.getStatus().name().equalsIgnoreCase("ACCEPTED") || s.getStatus().name().equalsIgnoreCase("SUCCESS")))
                .collect(Collectors.toList());

        entry.setAcceptanceRate((double) acceptedSubmissions.size() / totalSubmissions * 100.0);

        Map<Long, String> solvedProblemsMap = new HashMap<>(); 
        for (Submission s : acceptedSubmissions) {
            if (s.getProblem() != null) {
                Long pId = s.getProblem().getId();
                String diff = s.getProblem().getDifficulty() != null ? s.getProblem().getDifficulty().name().toUpperCase() : "EASY";
                solvedProblemsMap.put(pId, diff);
            }
        }

        int easy = 0, medium = 0, hard = 0;
        for (String difficulty : solvedProblemsMap.values()) {
            if ("EASY".equals(difficulty)) easy++;
            else if ("MEDIUM".equals(difficulty)) medium++;
            else if ("HARD".equals(difficulty)) hard++;
        }

        entry.setEasySolved(easy);
        entry.setMediumSolved(medium);
        entry.setHardSolved(hard);
        entry.setProblemsSolved(solvedProblemsMap.size()); 

        double calculatedScore = (easy * 100.0) + (medium * 200.0) + (hard * 300.0);
        entry.setTotalScore(calculatedScore);
        
        OptionalDouble avgTime = acceptedSubmissions.stream()
                .filter(s -> s.getExecutionTime() != null)
                .mapToDouble(Submission::getExecutionTime)
                .average();
        
        OptionalDouble avgMem = acceptedSubmissions.stream()
                .filter(s -> s.getMemoryUsed() != null)
                .mapToDouble(Submission::getMemoryUsed)
                .average();

        entry.setAvgExecutionTime(avgTime.orElse(0.0));
        entry.setAvgMemoryUsed(avgMem.orElse(0.0));

        Map<String, Long> langCounts = userSubmissions.stream()
                .filter(s -> s.getLanguage() != null)
                .collect(Collectors.groupingBy(s -> s.getLanguage().name(), Collectors.counting()));

        langCounts.entrySet().stream()
                .max(Map.Entry.comparingByValue())
                .ifPresent(e -> entry.setMostUsedLanguage(e.getKey()));

        entry.setUpdatedAt(LocalDateTime.now());
    }

    private void recalculateAndSaveRanks() {
        List<LeaderboardEntry> entries = leaderboardRepository.findAllByOrderByTotalScoreDescProblemsSolvedDesc()
                .stream()
                .filter(e -> !isAdminUser(e.getUser()))
                .collect(Collectors.toList());

        for (int i = 0; i < entries.size(); i++) {
            entries.get(i).setCurrentRank(i + 1);
        }
        if (!entries.isEmpty()) {
            leaderboardRepository.saveAll(entries);
        }
    }

    private LeaderboardEntryDto mapToDto(LeaderboardEntry entry) {
        LeaderboardEntryDto dto = new LeaderboardEntryDto();
        dto.setId(entry.getId());
        dto.setUserId(entry.getUser().getId());
        dto.setUsername(entry.getUser().getUsername());
        dto.setProblemsSolved(entry.getProblemsSolved());
        dto.setEasySolved(entry.getEasySolved() != null ? entry.getEasySolved() : 0);
        dto.setMediumSolved(entry.getMediumSolved() != null ? entry.getMediumSolved() : 0);
        dto.setHardSolved(entry.getHardSolved() != null ? entry.getHardSolved() : 0);
        dto.setAcceptanceRate(entry.getAcceptanceRate());
        dto.setTotalScore(entry.getTotalScore());
        dto.setCurrentRank(entry.getCurrentRank());
        dto.setMostUsedLanguage(entry.getMostUsedLanguage() != null ? entry.getMostUsedLanguage() : "N/A");
        dto.setAvgExecutionTime(entry.getAvgExecutionTime());
        dto.setAvgMemoryUsed(entry.getAvgMemoryUsed());
        dto.setUpdatedAt(entry.getUpdatedAt());
        return dto;
    }
}
