package dev.statunox.auth;

import static org.assertj.core.api.Assertions.assertThat;

import dev.statunox.notifications.EmailCopyCatalog;
import dev.statunox.notifications.EmailProvider;
import dev.statunox.users.Language;
import dev.statunox.users.User;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class AuthEmailServiceTest {
    private CapturingEmailProvider provider;
    private EmailCopyCatalog copy;
    private AuthEmailService emails;
    private User user;

    @BeforeEach
    void setUp() {
        provider = new CapturingEmailProvider();
        copy = new EmailCopyCatalog();
        emails = new AuthEmailService(provider, copy, "https://app.statunox.test/");
        user = new User();
        user.setDisplayName("Karl <Admin>");
        user.setEmail("karl@example.com");
        user.setLanguage(Language.FR);
    }

    @Test
    void sendsBrandedRegistrationVerificationEmail() {
        emails.sendVerification(user, "verification-token");

        SentEmail sent = provider.only();
        assertThat(sent.recipient()).isEqualTo("karl@example.com");
        assertThat(sent.subject()).isEqualTo(copy.text(Language.FR, "registration.subject"));
        assertThat(sent.textBody())
            .contains("https://app.statunox.test/verify-email?token=verification-token")
            .contains(copy.text(Language.FR, "registration.note"));
        assertThat(sent.htmlBody())
            .contains(copy.text(Language.FR, "registration.title"))
            .contains("Karl &lt;Admin&gt;")
            .doesNotContain("Karl <Admin>");
    }

    @Test
    void sendsPasswordResetEmailWithThirtyMinuteLink() {
        emails.sendPasswordReset(user, "reset-token");

        SentEmail sent = provider.only();
        assertThat(sent.subject()).isEqualTo(copy.text(Language.FR, "passwordReset.subject"));
        assertThat(sent.textBody())
            .contains("https://app.statunox.test/reset-password?token=reset-token")
            .contains(copy.text(Language.FR, "passwordReset.note"));
        assertThat(sent.htmlBody()).contains(copy.text(Language.FR, "passwordReset.action"));
    }

    @Test
    void sendsLoginSecurityAlertWithEscapedClientDetails() {
        emails.sendLoginAlert(user, Instant.parse("2026-07-27T12:30:00Z"), "203.0.113.8", "Browser <script>");

        SentEmail sent = provider.only();
        assertThat(sent.subject()).isEqualTo(copy.text(Language.FR, "login.subject"));
        assertThat(sent.textBody())
            .contains("27/07/2026 12:30:00 UTC")
            .contains("203.0.113.8")
            .contains("Browser <script>");
        assertThat(sent.htmlBody())
            .contains("Browser &lt;script&gt;")
            .doesNotContain("Browser <script>");
    }

    private static final class CapturingEmailProvider implements EmailProvider {
        private final List<SentEmail> sent = new ArrayList<>();

        @Override
        public void send(String recipient, String subject, String textBody, String htmlBody) {
            sent.add(new SentEmail(recipient, subject, textBody, htmlBody));
        }

        private SentEmail only() {
            assertThat(sent).hasSize(1);
            return sent.getFirst();
        }
    }

    private record SentEmail(String recipient, String subject, String textBody, String htmlBody) {}
}
