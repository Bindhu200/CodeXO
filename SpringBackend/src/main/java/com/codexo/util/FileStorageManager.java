package com.codexo.util;

import org.springframework.stereotype.Component;

import java.io.IOException;
import java.nio.file.FileSystems;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardOpenOption;
import java.nio.file.attribute.PosixFilePermission;
import java.util.Comparator;
import java.util.EnumSet;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Stream;

@Component
public class FileStorageManager {

    private static final boolean IS_POSIX = 
            FileSystems.getDefault().supportedFileAttributeViews().contains("posix");

    private static final Set<PosixFilePermission> DIRECTORY_PERMISSIONS =
            EnumSet.of(
                    PosixFilePermission.OWNER_READ,
                    PosixFilePermission.OWNER_WRITE,
                    PosixFilePermission.OWNER_EXECUTE,

                    PosixFilePermission.GROUP_READ,
                    PosixFilePermission.GROUP_WRITE,
                    PosixFilePermission.GROUP_EXECUTE,

                    PosixFilePermission.OTHERS_READ,
                    PosixFilePermission.OTHERS_WRITE,
                    PosixFilePermission.OTHERS_EXECUTE
            );

    private static final Set<PosixFilePermission> FILE_PERMISSIONS =
            EnumSet.of(
                    PosixFilePermission.OWNER_READ,
                    PosixFilePermission.OWNER_WRITE,

                    PosixFilePermission.GROUP_READ,
                    PosixFilePermission.GROUP_WRITE,

                    PosixFilePermission.OTHERS_READ,
                    PosixFilePermission.OTHERS_WRITE
            );

    private final Path rootLocation =
            Paths.get("/tmp/codexo_submissions")
                    .toAbsolutePath()
                    .normalize();

    public FileStorageManager() {
        initializeStorage();
    }

    private void initializeStorage() {
        try {
            Files.createDirectories(rootLocation);

            if (!Files.isDirectory(rootLocation)) {
                throw new IllegalStateException(
                        "Sandbox root is not a directory: " + rootLocation
                );
            }

            if (!Files.isWritable(rootLocation)) {
                throw new IllegalStateException(
                        "Sandbox root is not writable: " + rootLocation
                );
            }

        } catch (IOException exception) {
            throw new IllegalStateException(
                    "Could not initialize storage folder for compilation sandbox: " + rootLocation,
                    exception
            );
        }
    }

    public Path createTempFile(
            String code,
            String language,
            String input
    ) throws IOException {

        String submissionId = UUID.randomUUID().toString();

        Path submissionDirectory = rootLocation
                .resolve(submissionId)
                .normalize();

        validateSandboxPath(submissionDirectory);
        Files.createDirectory(submissionDirectory);
        applyDirectoryPermissions(submissionDirectory);

        // Write standard input file (.input.txt)
        Path inputPath = submissionDirectory
                .resolve(".input.txt")
                .normalize();

        validateSandboxPath(inputPath);

        Files.writeString(
                inputPath,
                input != null ? input : "",
                StandardOpenOption.CREATE,
                StandardOpenOption.TRUNCATE_EXISTING,
                StandardOpenOption.WRITE
        );
        applyFilePermissions(inputPath);

        // Write source code file
        String fileName = getFileName(language);
        Path sourceFilePath = submissionDirectory
                .resolve(fileName)
                .normalize();

        validateSandboxPath(sourceFilePath);

        Files.writeString(
                sourceFilePath,
                code != null ? code : "",
                StandardOpenOption.CREATE,
                StandardOpenOption.TRUNCATE_EXISTING,
                StandardOpenOption.WRITE
        );
        applyFilePermissions(sourceFilePath);

        return sourceFilePath;
    }

    public void cleanupFile(Path filePath) {
        if (filePath == null) {
            return;
        }

        Path normalizedFilePath = filePath
                .toAbsolutePath()
                .normalize();

        if (!normalizedFilePath.startsWith(rootLocation)) {
            System.err.println(
                    "Refusing sandbox cleanup outside root: " + normalizedFilePath
            );
            return;
        }

        Path submissionDirectory = normalizedFilePath.getParent();

        if (submissionDirectory == null
                || submissionDirectory.equals(rootLocation)
                || !submissionDirectory.startsWith(rootLocation)) {
            return;
        }

        try {
            if (!Files.exists(submissionDirectory)) {
                return;
            }

            // Using Try-With-Resources to prevent resource leak on File Stream
            try (Stream<Path> walk = Files.walk(submissionDirectory)) {
                walk.sorted(Comparator.reverseOrder())
                        .forEach(path -> {
                            try {
                                Files.deleteIfExists(path);
                            } catch (IOException exception) {
                                System.err.println(
                                        "Failed to delete sandbox path: "
                                                + path + " -> " + exception.getMessage()
                                );
                            }
                        });
            }

        } catch (IOException exception) {
            System.err.println(
                    "Warning: Failed to purge sandbox directory: "
                            + submissionDirectory + " -> " + exception.getMessage()
            );
        }
    }

    private void applyDirectoryPermissions(Path directory) throws IOException {
        if (IS_POSIX) {
            try {
                Files.setPosixFilePermissions(directory, DIRECTORY_PERMISSIONS);
            } catch (UnsupportedOperationException e) {
                // Fallback gracefully if filesystem doesn't support POSIX
            }
        }
    }

    private void applyFilePermissions(Path file) throws IOException {
        if (IS_POSIX) {
            try {
                Files.setPosixFilePermissions(file, FILE_PERMISSIONS);
            } catch (UnsupportedOperationException e) {
                // Fallback gracefully if filesystem doesn't support POSIX
            }
        }
    }

    private void validateSandboxPath(Path path) {
        Path normalizedPath = path
                .toAbsolutePath()
                .normalize();

        if (!normalizedPath.startsWith(rootLocation)) {
            throw new SecurityException(
                    "Sandbox path escaped storage root: " + normalizedPath
            );
        }
    }

    private String getFileName(String language) {
        if (language == null) {
            throw new IllegalArgumentException("Language cannot be null.");
        }

        return switch (language.toLowerCase().trim()) {
            case "java" -> "Solution.java";
            case "cpp", "c++" -> "solution.cpp";
            case "python", "py", "python3" -> "solution.py";
            case "javascript", "js", "node", "nodejs" -> "solution.js";
            default -> throw new IllegalArgumentException(
                    "Unsupported sandbox runtime compiler language: " + language
            );
        };
    }
}
