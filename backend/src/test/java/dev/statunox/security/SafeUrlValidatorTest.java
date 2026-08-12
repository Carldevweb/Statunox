package dev.statunox.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import dev.statunox.common.api.ApiException;
import org.junit.jupiter.api.Test;

class SafeUrlValidatorTest {
    private final SafeUrlValidator validator = new SafeUrlValidator();

    @Test
    void rejectsNonHttpProtocols() {
        assertThrows(ApiException.class, () -> validator.validate("file:///etc/passwd"));
        assertThrows(ApiException.class, () -> validator.validate("ftp://example.com/file"));
    }

    @Test
    void rejectsLoopbackAndPrivateDestinations() {
        assertThrows(ApiException.class, () -> validator.validate("http://127.0.0.1"));
        assertThrows(ApiException.class, () -> validator.validate("http://10.0.0.1"));
        assertThrows(ApiException.class, () -> validator.validate("http://[::1]"));
    }

    @Test
    void acceptsPublicHttpsDestination() {
        assertEquals("https", validator.validate("https://example.com/health").getScheme());
    }
}
