package in.waypoint.media;

import in.waypoint.common.ApiFailure;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import java.nio.file.StandardCopyOption;
import javax.imageio.ImageIO;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
class FileMediaStorage implements MediaStorage {
    private final String location;

    FileMediaStorage(@Value("${UPLOAD_DIRECTORY:./uploads}") String location) {
        this.location = location;
    }

    @Override
    public int put(String key, BufferedImage image, String format) throws IOException {
        Path destination = resolve(key);
        Path temporary = Files.createTempFile(destination.getParent(), ".upload-", ".tmp");
        try {
            if (!ImageIO.write(image, format, temporary.toFile())) {
                throw new IOException("Image encoder unavailable");
            }
            long size = Files.size(temporary);
            if (size > MediaImages.MAX_BYTES) {
                throw new ApiFailure(HttpStatus.PAYLOAD_TOO_LARGE, "TOO_LARGE", "The processed image is too large.");
            }
            Files.move(temporary, destination, StandardCopyOption.ATOMIC_MOVE);
            return (int) size;
        } finally {
            Files.deleteIfExists(temporary);
        }
    }

    @Override
    public Resource open(String key) throws IOException {
        Path file = resolve(key);
        return Files.isRegularFile(file, LinkOption.NOFOLLOW_LINKS) ? new FileSystemResource(file) : null;
    }

    @Override
    public void delete(String key) throws IOException {
        Files.deleteIfExists(resolve(key));
    }

    private Path resolve(String key) throws IOException {
        if (!key.matches("[a-f0-9-]{36}(?:-(?:480|960|1600))?\\.(?:jpg|png)")) {
            throw new IllegalArgumentException("Invalid generated media key");
        }
        if (location.isBlank()) {
            throw new IOException("Configure UPLOAD_DIRECTORY");
        }
        Path root = Files.createDirectories(Path.of(location).toAbsolutePath()).toRealPath();
        Path file = root.resolve(key);
        if (Files.isSymbolicLink(file)) {
            throw new IOException("Symbolic links are unsupported in media storage");
        }
        return file;
    }
}
