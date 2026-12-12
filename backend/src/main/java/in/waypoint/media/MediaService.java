package in.waypoint.media;

import in.waypoint.common.ApiFailure;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.Semaphore;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.core.io.Resource;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

@Service
public class MediaService {
    public record Image(UUID id, String url, String alt, int width, int height) {}
    record Contents(Resource resource, String contentType) {}
    private record Asset(UUID id, String key, String contentType, String alt, int width, int height) {}

    private static final List<Integer> WIDTHS = List.of(480, 960, 1600);
    private static final Logger LOG = LoggerFactory.getLogger(MediaService.class);
    private final Semaphore decoders = new Semaphore(2);
    private final JdbcTemplate db;
    private final MediaImages images;
    private final MediaStorage storage;

    MediaService(JdbcTemplate db, MediaImages images, MediaStorage storage) {
        this.db = db;
        this.images = images;
        this.storage = storage;
    }

    @Transactional(rollbackFor = IOException.class)
    public Image upload(MultipartFile file, String alt) throws IOException {
        if (alt.isBlank() || alt.length() > 500) {
            throw new ApiFailure(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Enter alternative text up to 500 characters.");
        }
        if (file.getSize() > MediaImages.MAX_BYTES) {
            throw new ApiFailure(HttpStatus.PAYLOAD_TOO_LARGE, "TOO_LARGE", "Choose an image of at most 5 MiB.");
        }
        if (!decoders.tryAcquire()) {
            throw new ApiFailure(HttpStatus.SERVICE_UNAVAILABLE, "RETRY_LATER", "Image processing is busy. Try again.");
        }
        try {
            return write(images.decode(file.getBytes(), file.getContentType(), file.getOriginalFilename()), alt.strip());
        } finally {
            decoders.release();
        }
    }

    private Image write(MediaImages.Decoded decoded, String alt) throws IOException {
        UUID id = UUID.randomUUID();
        String key = id + "." + decoded.extension();
        List<String> written = new ArrayList<>();
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCompletion(int status) {
                if (status == STATUS_ROLLED_BACK) remove(written);
            }
        });
        int bytes = storage.put(key, decoded.image(), decoded.extension());
        written.add(key);
        for (int limit : WIDTHS) {
            String variant = variant(key, limit);
            storage.put(variant, images.resize(decoded.image(), limit), decoded.extension());
            written.add(variant);
        }
        int width = decoded.image().getWidth();
        int height = decoded.image().getHeight();
        db.update("""
            INSERT INTO media_assets(id, storage_key, content_type, alt, width, height, byte_size)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """, id, key, decoded.contentType(), alt, width, height, bytes);
        return new Image(id, "/media/" + key, alt, width, height);
    }

    @Transactional
    public void delete(UUID id) {
        var assets = db.query("SELECT storage_key FROM media_assets WHERE id = ? FOR UPDATE",
            (row, number) -> row.getString(1), id);
        if (assets.isEmpty()) throw missing();
        String key = assets.getFirst();
        try {
            int removed = db.update("""
                DELETE FROM media_assets WHERE id = ?
                    AND NOT EXISTS (SELECT 1 FROM packages WHERE CAST(? AS uuid) = ANY(gallery))
                """, id, id);
            if (removed == 0) {
                throw new ApiFailure(HttpStatus.CONFLICT, "MEDIA_REFERENCED", "This image is still in use.");
            }
        } catch (DataIntegrityViolationException failure) {
            throw new ApiFailure(HttpStatus.CONFLICT, "MEDIA_REFERENCED", "This image is still in use.");
        }
        TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
            @Override
            public void afterCommit() {
                var files = new ArrayList<String>();
                files.add(key);
                WIDTHS.forEach(width -> files.add(variant(key, width)));
                remove(files);
            }
        });
    }

    Contents read(String key, Integer width, UUID owner, boolean admin) throws IOException {
        if (!key.matches("[a-f0-9-]{36}\\.(?:jpg|png)")) throw missing();
        if (width != null && !WIDTHS.contains(width)) {
            throw new ApiFailure(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Choose a supported image width.");
        }
        var assets = db.query("""
            SELECT m.id, m.storage_key, m.content_type, m.alt, m.width, m.height
            FROM media_assets m WHERE m.storage_key = ? AND (
                ? OR EXISTS (
                    SELECT 1 FROM destinations d WHERE d.cover_id = m.id AND d.active
                ) OR EXISTS (
                    SELECT 1 FROM packages p JOIN destinations d ON d.id = p.destination_id
                    WHERE (p.cover_id = m.id OR m.id = ANY(p.gallery)) AND p.published AND d.active
                ) OR EXISTS (
                    SELECT 1 FROM bookings b WHERE b.cover_id = m.id AND b.user_id = CAST(? AS uuid)
                )
            )
            """, (row, number) -> new Asset(row.getObject("id", UUID.class), row.getString("storage_key"),
            row.getString("content_type"), row.getString("alt"), row.getInt("width"), row.getInt("height")),
            key, admin, owner);
        if (assets.isEmpty()) throw missing();
        Asset asset = assets.getFirst();
        Resource file = width == null ? null : storage.open(variant(asset.key(), width));
        if (file == null) file = storage.open(asset.key());
        if (file == null) throw missing();
        return new Contents(file, asset.contentType());
    }

    private ApiFailure missing() {
        return new ApiFailure(HttpStatus.NOT_FOUND, "NOT_FOUND", "Image not found.");
    }

    private String variant(String key, int width) {
        int dot = key.lastIndexOf('.');
        return key.substring(0, dot) + "-" + width + key.substring(dot);
    }

    private void remove(List<String> keys) {
        for (String key : keys) {
            try {
                storage.delete(key);
            } catch (IOException failure) {
                LOG.warn("Image cleanup failed for {}", key);
            }
        }
    }
}
