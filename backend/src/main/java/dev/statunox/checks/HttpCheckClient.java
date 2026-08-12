package dev.statunox.checks;

import dev.statunox.common.api.ApiException;
import dev.statunox.security.SafeUrlValidator;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Optional;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

@Component
public class HttpCheckClient {
    private final SafeUrlValidator urlValidator;
    private final HttpClient client;
    private final Duration timeout;
    private final int maxBytes;

    public HttpCheckClient(SafeUrlValidator urlValidator,
                           @Value("${statunox.checks.timeout-seconds}") int timeoutSeconds,
                           @Value("${statunox.checks.max-response-bytes}") int maxBytes) {
        this.urlValidator = urlValidator;
        this.timeout = Duration.ofSeconds(timeoutSeconds);
        this.maxBytes = maxBytes;
        this.client = HttpClient.newBuilder().connectTimeout(timeout).followRedirects(HttpClient.Redirect.NEVER).build();
    }

    public Outcome execute(String value, int expectedStatus) {
        long started = System.nanoTime();
        try {
            URI uri = urlValidator.validate(value);
            for (int redirects = 0; redirects <= 3; redirects++) {
                HttpRequest request = HttpRequest.newBuilder(uri).timeout(timeout).GET()
                    .header("User-Agent", "Statunox/0.1")
                    .header("Accept", "*/*")
                    .build();
                HttpResponse<java.io.InputStream> response = client.send(request, HttpResponse.BodyHandlers.ofInputStream());
                try (var body = response.body()) {
                    body.readNBytes(maxBytes + 1);
                }
                int status = response.statusCode();
                if (status >= 300 && status < 400) {
                    Optional<String> location = response.headers().firstValue("location");
                    if (location.isEmpty() || redirects == 3) {
                        return failed(status, elapsed(started), "CHECK_REDIRECT_UNSAFE");
                    }
                    uri = urlValidator.validate(uri.resolve(location.get()).toString());
                    continue;
                }
                long elapsed = elapsed(started);
                return new Outcome(status == expectedStatus, status, elapsed,
                    status == expectedStatus ? null : "HTTP_STATUS_MISMATCH");
            }
        } catch (InterruptedException ex) {
            Thread.currentThread().interrupt();
            return failed(null, elapsed(started), "CHECK_INTERRUPTED");
        } catch (ApiException ex) {
            return failed(null, elapsed(started), ex.code());
        } catch (IOException ex) {
            return failed(null, elapsed(started), "CHECK_NETWORK_ERROR");
        } catch (RuntimeException ex) {
            return failed(null, elapsed(started), "CHECK_FAILED");
        }
        return failed(null, elapsed(started), "CHECK_FAILED");
    }

    private static Outcome failed(Integer status, long elapsed, String message) {
        return new Outcome(false, status, elapsed, message);
    }
    private static long elapsed(long started) { return Duration.ofNanos(System.nanoTime() - started).toMillis(); }
    public record Outcome(boolean available, Integer httpStatus, long responseTimeMs, String errorCode) {}
}
