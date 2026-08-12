package dev.statunox.notifications;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.MailPreparationException;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "statunox.notifications.provider", havingValue = "smtp")
public class SmtpEmailProvider implements EmailProvider {
    private final JavaMailSender sender;
    private final String from;
    private final String fromName;

    public SmtpEmailProvider(JavaMailSender sender,
                             @Value("${statunox.notifications.from}") String from,
                             @Value("${statunox.notifications.from-name}") String fromName) {
        this.sender = sender;
        this.from = from;
        this.fromName = fromName;
    }

    @Override
    public void send(String recipient, String subject, String textBody, String htmlBody) {
        MimeMessage message = sender.createMimeMessage();
        try {
            MimeMessageHelper helper = new MimeMessageHelper(message, StandardCharsets.UTF_8.name());
            helper.setFrom(from, fromName);
            helper.setTo(recipient);
            helper.setSubject(subject);
            if (htmlBody == null || htmlBody.isBlank()) {
                helper.setText(textBody);
            } else {
                helper.setText(textBody, htmlBody);
            }
            sender.send(message);
        } catch (MessagingException | UnsupportedEncodingException exception) {
            throw new MailPreparationException("Unable to prepare the transactional email", exception);
        }
    }
}
