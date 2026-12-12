package in.waypoint.media;

import in.waypoint.common.ApiFailure;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.awt.geom.AffineTransform;
import java.nio.ByteBuffer;
import java.nio.ByteOrder;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.Locale;
import javax.imageio.ImageIO;
import javax.imageio.stream.MemoryCacheImageInputStream;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
class MediaImages {
    static final int MAX_BYTES = 5 * 1024 * 1024;
    record Decoded(BufferedImage image, String extension, String contentType) {}

    Decoded decode(byte[] content, String mime, String filename) throws IOException {
        if (content.length > MAX_BYTES) {
            throw new ApiFailure(HttpStatus.PAYLOAD_TOO_LARGE, "TOO_LARGE", "Choose an image of at most 5 MiB.");
        }
        if (filename == null || filename.contains("/") || filename.contains("\\")) {
            throw unsupported();
        }
        String name = filename.toLowerCase(Locale.ROOT);
        boolean png = "image/png".equals(mime) && name.endsWith(".png");
        boolean jpeg = "image/jpeg".equals(mime) && (name.endsWith(".jpg") || name.endsWith(".jpeg"));
        if (!png && !jpeg || jpeg && (content.length < 4
                || content[content.length - 2] != (byte) 0xff || content[content.length - 1] != (byte) 0xd9)) {
            throw unsupported();
        }
        try (var input = new MemoryCacheImageInputStream(new ByteArrayInputStream(content))) {
            var readers = ImageIO.getImageReaders(input);
            if (!readers.hasNext()) {
                throw unsupported();
            }
            var reader = readers.next();
            try {
                if (!reader.getFormatName().equalsIgnoreCase(png ? "png" : "JPEG")) {
                    throw unsupported();
                }
                reader.setInput(input, false, false);
                int width = reader.getWidth(0);
                int height = reader.getHeight(0);
                if (width < 1 || height < 1 || width > 6000 || height > 6000 || (long) width * height > 24000000) {
                    throw new ApiFailure(HttpStatus.BAD_REQUEST, "INVALID_INPUT", "Image dimensions exceed the upload limit.");
                }
                if (png && animatedPng(content)) {
                    throw unsupported();
                }
                var image = reader.read(0);
                if (image == null) {
                    throw unsupported();
                }
                return new Decoded(jpeg ? orient(image, jpegOrientation(content)) : image, png ? "png" : "jpg", mime);
            } finally {
                reader.dispose();
            }
        } catch (javax.imageio.IIOException exception) {
            throw unsupported();
        }
    }

    private int jpegOrientation(byte[] data) {
        int cursor = 2;
        while (cursor + 4 <= data.length && data[cursor] == (byte) 0xff) {
            int marker = Byte.toUnsignedInt(data[cursor + 1]);
            if (marker == 0xff) { cursor++; continue; }
            if (marker == 0xda || marker == 0xd9) break;
            int length = (Byte.toUnsignedInt(data[cursor + 2]) << 8) | Byte.toUnsignedInt(data[cursor + 3]);
            int payload = cursor + 4;
            if (length < 2 || length > data.length - cursor - 2) break;
            if (marker == 0xe1 && length >= 16 && data[payload] == 'E' && data[payload + 1] == 'x'
                    && data[payload + 2] == 'i' && data[payload + 3] == 'f'
                    && data[payload + 4] == 0 && data[payload + 5] == 0) {
                return tiffOrientation(ByteBuffer.wrap(data, payload + 6, length - 8).slice());
            }
            cursor += 2 + length;
        }
        return 1;
    }

    private int tiffOrientation(ByteBuffer directory) {
        int order = directory.getShort(0);
        if (order == 0x4949) directory.order(ByteOrder.LITTLE_ENDIAN);
        else if (order != 0x4d4d) return 1;
        if (directory.getShort(2) != 42) return 1;
        int offset = directory.getInt(4);
        if (offset < 8 || offset > directory.limit() - 2) return 1;
        int count = Short.toUnsignedInt(directory.getShort(offset));
        int first = offset + 2;
        if (count > (directory.limit() - first) / 12) return 1;
        for (int index = 0; index < count; index++) {
            int entry = first + 12 * index;
            if (directory.getShort(entry) == 0x0112 && directory.getShort(entry + 2) == 3 && directory.getInt(entry + 4) == 1) {
                return Short.toUnsignedInt(directory.getShort(entry + 8));
            }
        }
        return 1;
    }

    private BufferedImage orient(BufferedImage source, int orientation) {
        if (orientation < 2 || orientation > 8) return source;
        int w = source.getWidth();
        int h = source.getHeight();
        boolean swapsAxes = orientation >= 5;
        var image = new BufferedImage(swapsAxes ? h : w, swapsAxes ? w : h, BufferedImage.TYPE_INT_RGB);
        AffineTransform transform = switch (orientation) {
            case 2 -> new AffineTransform(-1, 0, 0, 1, w, 0);
            case 3 -> new AffineTransform(-1, 0, 0, -1, w, h);
            case 4 -> new AffineTransform(1, 0, 0, -1, 0, h);
            case 5 -> new AffineTransform(0, 1, 1, 0, 0, 0);
            case 6 -> new AffineTransform(0, 1, -1, 0, h, 0);
            case 7 -> new AffineTransform(0, -1, -1, 0, h, w);
            case 8 -> new AffineTransform(0, -1, 1, 0, 0, w);
            default -> throw new IllegalStateException("Invalid orientation");
        };
        var graphics = image.createGraphics();
        try {
            graphics.drawImage(source, transform, null);
        } finally {
            graphics.dispose();
        }
        return image;
    }

    private boolean animatedPng(byte[] content) {
        var chunks = java.nio.ByteBuffer.wrap(content);
        chunks.position(8);
        while (chunks.remaining() >= 12) {
            int bytes = chunks.getInt();
            int type = chunks.getInt();
            if (type == 0x6163544c) return true; // acTL
            if (bytes < 0 || bytes > chunks.remaining() - 4) return true;
            chunks.position(chunks.position() + bytes + 4);
            if (type == 0x49454e44) return false; // IEND
        }
        return true;
    }

    BufferedImage resize(BufferedImage image, int limit) {
        if (image.getWidth() <= limit) {
            return image;
        }
        int height = Math.max(1, (int) Math.round((double) image.getHeight() * limit / image.getWidth()));
        var scaled = new BufferedImage(limit, height,
            image.getColorModel().hasAlpha() ? BufferedImage.TYPE_INT_ARGB : BufferedImage.TYPE_INT_RGB);
        var canvas = scaled.createGraphics();
        try {
            canvas.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
            canvas.drawImage(image, 0, 0, limit, height, null);
        } finally {
            canvas.dispose();
        }
        return scaled;
    }

    private ApiFailure unsupported() {
        return new ApiFailure(HttpStatus.UNSUPPORTED_MEDIA_TYPE, "UNSUPPORTED_IMAGE", "Choose a valid JPEG or PNG image.");
    }
}
