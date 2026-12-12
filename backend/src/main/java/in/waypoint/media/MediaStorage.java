package in.waypoint.media;

import java.awt.image.BufferedImage;
import java.io.IOException;
import org.springframework.core.io.Resource;

interface MediaStorage {
    int put(String key, BufferedImage image, String format) throws IOException;
    Resource open(String key) throws IOException;
    void delete(String key) throws IOException;
}
