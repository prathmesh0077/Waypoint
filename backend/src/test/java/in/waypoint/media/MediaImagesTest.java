package in.waypoint.media;

import in.waypoint.common.ApiFailure;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.Test;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

class MediaImagesTest {
    @Test
    void checksDecodedFormatAndProducesBoundedVariants() throws Exception {
        var original = new BufferedImage(1000, 500, BufferedImage.TYPE_INT_RGB);
        var encoded = new ByteArrayOutputStream();
        ImageIO.write(original, "png", encoded);
        var images = new MediaImages();
        var decoded = images.decode(encoded.toByteArray(), "image/png", "cover.png");
        assertThat(decoded.image().getWidth()).isEqualTo(1000);
        assertThat(decoded.image().getHeight()).isEqualTo(500);
        assertThat(images.resize(decoded.image(), 480).getWidth()).isEqualTo(480);
        assertThat(images.resize(decoded.image(), 1600)).isSameAs(decoded.image());
        assertThatThrownBy(() -> images.decode(encoded.toByteArray(), "image/jpeg", "cover.jpg"))
            .isInstanceOf(ApiFailure.class);
        assertThatThrownBy(() -> images.decode(encoded.toByteArray(), "image/png", "../cover.png"))
            .isInstanceOf(ApiFailure.class);
    }
    @Test
    void rotatesJpegFromExifAndRejectsMissingEndMarker() throws Exception {
        var original = new BufferedImage(12, 6, BufferedImage.TYPE_INT_RGB);
        var encoded = new ByteArrayOutputStream();
        ImageIO.write(original, "jpg", encoded);
        byte[] jpeg = encoded.toByteArray();
        byte[] exif = java.util.HexFormat.of().parseHex(
            "ffe100224578696600004d4d002a00000008000101120003000000010006000000000000");
        var fixture = new ByteArrayOutputStream();
        fixture.write(jpeg,0,2);
        fixture.write(exif);
        fixture.write(jpeg,2,jpeg.length-2);
        var decoded = new MediaImages().decode(fixture.toByteArray(),"image/jpeg","cover.jpg");
        assertThat(decoded.image().getWidth()).isEqualTo(6);
        assertThat(decoded.image().getHeight()).isEqualTo(12);
        assertThatThrownBy(() -> new MediaImages().decode(
            java.util.Arrays.copyOf(jpeg,jpeg.length-2),"image/jpeg","broken.jpg")).isInstanceOf(ApiFailure.class);
    }

}
