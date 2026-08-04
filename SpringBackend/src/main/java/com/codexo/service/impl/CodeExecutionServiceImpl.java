package com.codexo.service.impl;

import com.codexo.service.CodeExecutionService;
import com.codexo.util.FileStorageManager;
import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

@Service
public class CodeExecutionServiceImpl implements CodeExecutionService {

    private static final String SANDBOX_CONTAINER = "codexo-sandbox";
    private static final String SANDBOX_ROOT = "/tmp/codexo_submissions";

    private static final long COMPILATION_TIMEOUT_SECONDS = 20L;
    private static final long HOST_WATCHDOG_GRACE_MILLIS = 3000L;

    private final FileStorageManager fileStorageManager;

    public CodeExecutionServiceImpl(FileStorageManager fileStorageManager) {
        this.fileStorageManager = fileStorageManager;
    }

    @Override
    public Map<String, Object> execute(String code, String language, String input, Double timeLimit, Double memoryLimit) {
        return executeDynamic(code, language, input, timeLimit, memoryLimit);
    }

    @Override
    public Map<String, Object> executeDynamic(String code, String language, String input, Double timeLimit, Double memoryLimit) {
        Map<String, Object> result = new HashMap<>();
        List<Map<String, Object>> testCaseResults = new ArrayList<>();

        List<String> dynamicInputs = splitTestCases(input);
        String normalizedLanguage = normalizeLanguage(language);

        String compiledPayloadCode = wrapCodeWithHeaders(code, normalizedLanguage);

        double effectiveTimeLimit = timeLimit != null && timeLimit > 0 ? timeLimit : 5.0;
        double effectiveMemoryLimit = memoryLimit != null && memoryLimit > 0 ? memoryLimit : 256.0;

        String finalStatus = "SUCCESS";
        double maxExecutionTimeSeconds = 0.0;
        double maxMemoryUsedMb = 0.0;

        StringBuilder combinedOutput = new StringBuilder();
        Path sourceFilePath = null;

        try {
            sourceFilePath = fileStorageManager.createTempFile(compiledPayloadCode, normalizedLanguage, "");

            File sourceFile = sourceFilePath.toAbsolutePath().toFile();
            String submissionDirectory = sourceFile.getParentFile().getName();
            String fileName = sourceFile.getName();

            String containerWorkingDirectory = SANDBOX_ROOT + "/" + submissionDirectory;
            Path workspaceDirectory = sourceFilePath.getParent();

            Path stdoutFile = workspaceDirectory.resolve(".stdout.txt");
            Path stderrFile = workspaceDirectory.resolve(".stderr.txt");
            Path compileStdoutFile = workspaceDirectory.resolve(".compile.stdout.txt");
            Path compileStderrFile = workspaceDirectory.resolve(".compile.stderr.txt");
            Path runtimeMetricsFile = workspaceDirectory.resolve(".runtime.metrics.txt");
            Path memoryMetricsFile = workspaceDirectory.resolve(".memory.metrics.txt");
            Path inputFile = workspaceDirectory.resolve(".input.txt");

            String compileCommand = getCompilationCommand(normalizedLanguage, fileName);

            if (compileCommand != null) {
                ProcessExecutionResult compileResult = executeContainerCommand(
                        containerWorkingDirectory,
                        compileCommand,
                        compileStdoutFile,
                        compileStderrFile,
                        COMPILATION_TIMEOUT_SECONDS * 1000L
                );

                String compilationOutput = readFileSafely(compileStdoutFile);
                String compilationError = readFileSafely(compileStderrFile);

                if (!compileResult.exited() || compileResult.exitCode() != 0) {
                    String compilerMessage = !compilationError.isBlank() ? compilationError : compilationOutput;

                    Map<String, Object> compilationCase = createFailureCase(
                            0, "", "COMPILATION_ERROR",
                            compilerMessage.isBlank() ? "Compilation failed." : compilerMessage,
                            0.0, 0.0
                    );

                    testCaseResults.add(compilationCase);
                    finalStatus = "COMPILATION_ERROR";

                    return buildFinalResult(result, finalStatus, combinedOutput, maxExecutionTimeSeconds, maxMemoryUsedMb, testCaseResults);
                }
            }

            String executionCommand = getExecutionCommand(normalizedLanguage, fileName, effectiveMemoryLimit);

            for (int index = 0; index < dynamicInputs.size(); index++) {
                String currentInput = normalizeInput(dynamicInputs.get(index));

                Map<String, Object> caseResult = new HashMap<>();
                caseResult.put("index", index);
                caseResult.put("input", currentInput);

                resetExecutionArtifacts(stdoutFile, stderrFile, runtimeMetricsFile, memoryMetricsFile);
                Files.writeString(inputFile, currentInput, StandardOpenOption.CREATE, StandardOpenOption.TRUNCATE_EXISTING, StandardOpenOption.WRITE);

                String measuredCommand = buildMeasuredExecutionCommand(executionCommand, effectiveTimeLimit);
                long hostWatchdogMillis = Math.max(1000L, (long) Math.ceil(effectiveTimeLimit * 1000.0) + HOST_WATCHDOG_GRACE_MILLIS);

                ProcessExecutionResult executionResult = executeContainerCommand(
                        containerWorkingDirectory,
                        measuredCommand,
                        stdoutFile,
                        stderrFile,
                        hostWatchdogMillis
                );

                String output = readFileSafely(stdoutFile).trim();
                String errorOutput = readFileSafely(stderrFile).trim();

                RuntimeMetrics runtimeMetrics = readRuntimeMetrics(runtimeMetricsFile, memoryMetricsFile);
                double executionTimeSeconds = runtimeMetrics.executionTimeSeconds();
                double memoryUsedMb = runtimeMetrics.memoryUsedMb();

                maxExecutionTimeSeconds = Math.max(maxExecutionTimeSeconds, executionTimeSeconds);
                maxMemoryUsedMb = Math.max(maxMemoryUsedMb, memoryUsedMb);

                if (!executionResult.exited() || executionResult.exitCode() != 0) {
                    int exitCode = executionResult.exitCode();
                    String runtimeStatus = isMemoryFailure(exitCode, errorOutput) ? "MEMORY_LIMIT_EXCEEDED" :
                            (exitCode == 124 || exitCode == 137) ? "TIME_LIMIT_EXCEEDED" : "RUNTIME_ERROR";

                    String runtimeMessage = errorOutput.isBlank() ? "Runtime terminated with exit code " + exitCode : errorOutput;

                    caseResult.put("status", runtimeStatus);
                    caseResult.put("output", runtimeMessage);
                    caseResult.put("executionTime", executionTimeSeconds);
                    caseResult.put("memoryUsed", memoryUsedMb);

                    testCaseResults.add(caseResult);
                    finalStatus = chooseHigherPriorityStatus(finalStatus, runtimeStatus);
                    continue;
                }

                caseResult.put("status", "SUCCESS");
                caseResult.put("output", output);
                caseResult.put("executionTime", executionTimeSeconds);
                caseResult.put("memoryUsed", memoryUsedMb);

                testCaseResults.add(caseResult);

                if (!combinedOutput.isEmpty()) combinedOutput.append("\n---case---\n");
                combinedOutput.append(output);
            }

        } catch (Exception exception) {
            Map<String, Object> internalErrorCase = createFailureCase(
                    testCaseResults.size(), "", "RUNTIME_ERROR",
                    exception.getMessage() != null ? exception.getMessage() : "Internal execution engine error.",
                    0.0, 0.0
            );
            testCaseResults.add(internalErrorCase);
            finalStatus = chooseHigherPriorityStatus(finalStatus, "RUNTIME_ERROR");
        } finally {
            cleanupExecutionFiles(sourceFilePath);
        }

        return buildFinalResult(result, finalStatus, combinedOutput, maxExecutionTimeSeconds, maxMemoryUsedMb, testCaseResults);
    }

    private String wrapCodeWithHeaders(String userCode, String language) {
        if (userCode == null) return "";
        
        // Unescape raw string-escaped newlines/tabs coming from JSON payloads and normalize carriage returns
        String cleaned = userCode
                .replace("\\r\\n", "\n")
                .replace("\\n", "\n")
                .replace("\\r", "\n")
                .replace("\\t", "\t");

        // Extra sanitization for JavaScript runtime files to prevent hidden token or parser crashes
        if ("javascript".equals(language)) {
            cleaned = cleaned.replace("\u0000", "").replace("\uFEFF", "");
        }

        return cleaned;
    }

    private Map<String, Object> buildFinalResult(Map<String, Object> result, String status, StringBuilder combinedOutput, double executionTime, double memoryUsed, List<Map<String, Object>> testCases) {
        result.put("status", status);
        result.put("output", combinedOutput.toString());
        result.put("executionTime", executionTime);
        result.put("memoryUsed", memoryUsed);
        result.put("testCases", testCases);
        return result;
    }

    private Map<String, Object> createFailureCase(int index, String input, String status, String output, double executionTime, double memoryUsed) {
        Map<String, Object> caseResult = new HashMap<>();
        caseResult.put("index", index);
        caseResult.put("input", input);
        caseResult.put("status", status);
        caseResult.put("output", output);
        caseResult.put("executionTime", executionTime);
        caseResult.put("memoryUsed", memoryUsed);
        return caseResult;
    }

    private List<String> splitTestCases(String input) {
        List<String> dynamicInputs = new ArrayList<>();
        if (input != null && !input.trim().isEmpty()) {
            dynamicInputs = Arrays.stream(input.split("---case---", -1))
                    .map(String::trim)
                    .collect(Collectors.toList());
        }
        if (dynamicInputs.isEmpty()) {
            dynamicInputs.add(input != null ? input : "");
        }
        return dynamicInputs;
    }

    private String normalizeInput(String input) {
        if (input == null) return "";
        return input.replace("\\n", System.lineSeparator()).replace("\\r", "");
    }

    private String normalizeLanguage(String language) {
        if (language == null) throw new IllegalArgumentException("Language cannot be null.");
        return switch (language.toLowerCase().trim()) {
            case "java" -> "java";
            case "cpp", "c++" -> "cpp";
            case "python", "py", "python3" -> "python";
            case "javascript", "js", "node", "nodejs" -> "javascript";
            default -> throw new IllegalArgumentException("Unsupported sandbox language: " + language);
        };
    }

    private String getCompilationCommand(String language, String fileName) {
        return switch (language) {
            case "java" -> "javac " + shellQuote(fileName);
            case "cpp" -> "g++ -std=c++17 -O2 " + shellQuote(fileName) + " -o prog";
            case "python", "javascript" -> null; // Interpreted runtime execution
            default -> throw new IllegalArgumentException("Unsupported language: " + language);
        };
    }

    private String getExecutionCommand(String language, String fileName, double memoryLimitMb) {
        int maxHeap = Math.max(16, (int) Math.floor(memoryLimitMb * 0.75));
        return switch (language) {
            case "java" -> "java -Xms8m -Xmx" + maxHeap + "m Solution < .input.txt";
            case "cpp" -> "./prog < .input.txt";
            case "python" -> "python3 " + shellQuote(fileName) + " < .input.txt";
            case "javascript" -> "node " + shellQuote(fileName) + " < .input.txt";
            default -> throw new IllegalArgumentException("Unsupported language: " + language);
        };
    }

    private String buildMeasuredExecutionCommand(String executionCommand, double timeLimitSeconds) {
        String timeoutValue = String.format(java.util.Locale.ROOT, "%.6fs", timeLimitSeconds);
        String timedCommand = "start_ns=$(date +%s%N); "
                + "/usr/bin/time -f '%M' -o .memory.metrics.txt "
                + "timeout --signal=KILL --kill-after=1s " + shellQuote(timeoutValue) + " "
                + "sh -c " + shellQuote(executionCommand) + "; "
                + "exit_code=$?; "
                + "end_ns=$(date +%s%N); "
                + "elapsed_ns=$((end_ns - start_ns)); "
                + "printf '%s\\n' \"$elapsed_ns\" > .runtime.metrics.txt; "
                + "exit \"$exit_code\"";

        return "sh -c " + shellQuote(timedCommand);
    }

    private ProcessExecutionResult executeContainerCommand(
            String workingDirectory, 
            String command, 
            Path stdoutFile, 
            Path stderrFile, 
            long timeoutMillis
    ) throws IOException, InterruptedException {
        
        List<String> commandList = List.of(
                "docker", "exec", 
                "-i", 
                "-w", workingDirectory, 
                SANDBOX_CONTAINER, 
                "sh", "-c", command
        );

        ProcessBuilder processBuilder = new ProcessBuilder(commandList);
        processBuilder.redirectOutput(stdoutFile.toFile());
        processBuilder.redirectError(stderrFile.toFile());

        Process process = processBuilder.start();
        boolean exited = process.waitFor(timeoutMillis, TimeUnit.MILLISECONDS);

        if (!exited) {
            process.destroyForcibly();
            process.waitFor(2, TimeUnit.SECONDS);
            return new ProcessExecutionResult(false, -1);
        }

        return new ProcessExecutionResult(true, process.exitValue());
    }

    private RuntimeMetrics readRuntimeMetrics(Path runtimeMetricsFile, Path memoryMetricsFile) {
        double executionTimeSeconds = 0.0;
        double memoryUsedMb = 0.0;

        try {
            if (runtimeMetricsFile != null && Files.exists(runtimeMetricsFile)) {
                String runtimeValue = Files.readString(runtimeMetricsFile).trim();
                if (!runtimeValue.isBlank()) {
                    executionTimeSeconds = Long.parseLong(runtimeValue) / 1_000_000_000.0;
                }
            }
        } catch (Exception ignored) {}

        try {
            if (memoryMetricsFile != null && Files.exists(memoryMetricsFile)) {
                String memoryValue = Files.readString(memoryMetricsFile).trim();
                if (!memoryValue.isBlank()) {
                    memoryUsedMb = Long.parseLong(memoryValue) / 1024.0;
                }
            }
        } catch (Exception ignored) {}

        return new RuntimeMetrics(executionTimeSeconds, memoryUsedMb);
    }

    private void resetExecutionArtifacts(Path stdoutFile, Path stderrFile, Path runtimeMetricsFile, Path memoryMetricsFile) throws IOException {
        Files.deleteIfExists(stdoutFile);
        Files.deleteIfExists(stderrFile);
        Files.deleteIfExists(runtimeMetricsFile);
        Files.deleteIfExists(memoryMetricsFile);
    }

    private boolean isMemoryFailure(int exitCode, String stderr) {
        String normalizedError = stderr == null ? "" : stderr.toLowerCase();
        return exitCode == 134
                || normalizedError.contains("outofmemoryerror")
                || normalizedError.contains("cannot allocate memory")
                || normalizedError.contains("memoryerror")
                || normalizedError.contains("heap out of memory")
                || normalizedError.contains("std::bad_alloc");
    }

    private String chooseHigherPriorityStatus(String currentStatus, String candidateStatus) {
        if (statusPriority(candidateStatus) > statusPriority(currentStatus)) {
            return candidateStatus;
        }
        return currentStatus;
    }

    private int statusPriority(String status) {
        return switch (status) {
            case "COMPILATION_ERROR" -> 50;
            case "MEMORY_LIMIT_EXCEEDED" -> 40;
            case "TIME_LIMIT_EXCEEDED" -> 30;
            case "RUNTIME_ERROR" -> 20;
            case "WRONG_ANSWER" -> 10;
            case "SUCCESS", "ACCEPTED" -> 0;
            default -> 15;
        };
    }

    private String readFileSafely(Path path) {
        if (path == null || !Files.exists(path)) return "";
        try {
            return Files.readString(path);
        } catch (IOException exception) {
            return "";
        }
    }

    private void cleanupExecutionFiles(Path sourceFilePath) {
        if (sourceFilePath == null) return;
        fileStorageManager.cleanupFile(sourceFilePath);
    }

    private String shellQuote(String value) {
        return "'" + value.replace("'", "'\"'\"'") + "'";
    }

    private record ProcessExecutionResult(boolean exited, int exitCode) {}
    private record RuntimeMetrics(double executionTimeSeconds, double memoryUsedMb) {}
}
