package dev.statunox.auth;

import dev.statunox.notifications.EmailCopyCatalog;
import dev.statunox.notifications.EmailProvider;
import dev.statunox.users.Language;
import dev.statunox.users.User;
import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.util.HtmlUtils;

@Service
public class AuthEmailService {
    private static final Logger log = LoggerFactory.getLogger(AuthEmailService.class);

    private final EmailProvider email;
    private final EmailCopyCatalog copy;
    private final String frontendUrl;

    public AuthEmailService(EmailProvider email, EmailCopyCatalog copy,
                            @Value("${statunox.frontend-url}") String frontendUrl) {
        this.email = email;
        this.copy = copy;
        this.frontendUrl = frontendUrl.replaceAll("/+$", "");
    }

    public void sendVerification(User user, String token) {
        sendActionEmail(user, "registration", frontendUrl + "/verify-email?token=" + token);
    }

    public void sendPasswordReset(User user, String token) {
        sendActionEmail(user, "passwordReset", frontendUrl + "/reset-password?token=" + token);
    }

    public void sendLoginAlert(User user, Instant loggedInAt, String ipAddress, String userAgent) {
        Language language = language(user);
        String name = safe(user.getDisplayName(), 80, language);
        Map<String, String> values = commonValues(language);
        values.put("title", copy.text(language, "login.title"));
        values.put("preheader", copy.text(language, "login.preheader"));
        values.put("greeting", copy.format(language, "login.greeting", Map.of("name", name)));
        values.put("message", copy.text(language, "login.message"));
        values.put("dateLabel", copy.text(language, "common.dateLabel"));
        values.put("date", formatDate(language, loggedInAt));
        values.put("ipLabel", copy.text(language, "common.ipLabel"));
        values.put("ip", safe(ipAddress, 64, language));
        values.put("deviceLabel", copy.text(language, "common.deviceLabel"));
        values.put("device", safe(userAgent, 180, language));
        values.put("afterDetails", copy.text(language, "login.afterDetails"));
        values.put("action", copy.text(language, "login.action"));
        values.put("link", frontendUrl + "/forgot-password");
        values.put("note", copy.text(language, "login.note"));

        sendAfterCommit(user, "login", new EmailContent(
            copy.text(language, "login.subject"),
            copy.render("login.txt", values),
            copy.render("login.html", htmlValues(values))
        ));
    }

    private void sendActionEmail(User user, String messagePrefix, String link) {
        Language language = language(user);
        String name = safe(user.getDisplayName(), 80, language);
        Map<String, String> values = commonValues(language);
        values.put("title", copy.text(language, messagePrefix + ".title"));
        values.put("preheader", copy.text(language, messagePrefix + ".preheader"));
        values.put("greeting", copy.format(
            language, messagePrefix + ".greeting", Map.of("name", name)));
        values.put("message", copy.text(language, messagePrefix + ".message"));
        values.put("action", copy.text(language, messagePrefix + ".action"));
        values.put("link", link);
        values.put("note", copy.text(language, messagePrefix + ".note"));

        sendAfterCommit(user, messagePrefix, new EmailContent(
            copy.text(language, messagePrefix + ".subject"),
            copy.render("action.txt", values),
            copy.render("action.html", htmlValues(values))
        ));
    }

    private Map<String, String> commonValues(Language language) {
        Map<String, String> values = new LinkedHashMap<>();
        values.put("lang", language.name().toLowerCase(Locale.ROOT));
        values.put("brand", copy.text(language, "common.brand"));
        values.put("footer", copy.text(language, "common.footer"));
        return values;
    }

    private static Map<String, String> htmlValues(Map<String, String> values) {
        Map<String, String> escaped = new LinkedHashMap<>();
        values.forEach((key, value) -> escaped.put(key, HtmlUtils.htmlEscape(value)));
        return escaped;
    }

    private String formatDate(Language language, Instant instant) {
        return DateTimeFormatter.ofPattern(
                copy.text(language, "common.datePattern"), Locale.ROOT)
            .withZone(ZoneOffset.UTC)
            .format(instant);
    }

    private void sendAfterCommit(User user, String type, EmailContent content) {
        Runnable delivery = () -> {
            try {
                email.send(user.getEmail(), content.subject(), content.textBody(), content.htmlBody());
            } catch (RuntimeException exception) {
                log.error("account_email_failed user_id={} type={} cause={}",
                    user.getId(), type, exception.getClass().getSimpleName());
            }
        };
        if (TransactionSynchronizationManager.isSynchronizationActive()
            && TransactionSynchronizationManager.isActualTransactionActive()) {
            TransactionSynchronizationManager.registerSynchronization(new TransactionSynchronization() {
                @Override
                public void afterCommit() {
                    delivery.run();
                }
            });
        } else {
            delivery.run();
        }
    }

    private String safe(String value, int maxLength, Language language) {
        if (value == null || value.isBlank()) {
            return copy.text(language, "common.unavailable");
        }
        String normalized = value.replaceAll("[\\r\\n\\t]+", " ").strip();
        return normalized.length() <= maxLength
            ? normalized
            : normalized.substring(0, maxLength) + copy.text(language, "common.truncationSuffix");
    }

    private static Language language(User user) {
        return user.getLanguage() == null ? Language.FR : user.getLanguage();
    }

    private record EmailContent(String subject, String textBody, String htmlBody) {}
}
