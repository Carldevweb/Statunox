package dev.statunox.notifications.infrastructure.email;

import dev.statunox.notifications.application.port.EmailProvider;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(
    name = "statunox.notifications.provider",
    havingValue = "log",
    matchIfMissing = true)
public class LogEmailProvider implements EmailProvider {
  private static final Logger log = LoggerFactory.getLogger(LogEmailProvider.class);

  @Override
  public void send(String recipient, String subject, String textBody, String htmlBody) {
    log.info("notification_provider=log recipient={} subject={}", recipient, subject);
  }
}
