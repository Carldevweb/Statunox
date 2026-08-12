package dev.statunox.notifications;

import dev.statunox.users.Language;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.EnumMap;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Properties;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.springframework.stereotype.Component;

@Component
public class EmailCopyCatalog {
    private static final String RESOURCE_PREFIX = "email-templates/";
    private static final Pattern PLACEHOLDER = Pattern.compile("\\{\\{([a-zA-Z0-9.]+)}}");
    private final Map<Language, Properties> messages = new EnumMap<>(Language.class);
    private final Map<String, String> templates = new LinkedHashMap<>();

    public EmailCopyCatalog() {
        messages.put(Language.FR, loadMessages("fr"));
        messages.put(Language.EN, loadMessages("en"));
        templates.put("action.html", loadTextResource("action.html"));
        templates.put("action.txt", loadTextResource("action.txt"));
        templates.put("login.html", loadTextResource("login.html"));
        templates.put("login.txt", loadTextResource("login.txt"));
    }

    public String text(Language language, String key) {
        Language selected = language == null ? Language.FR : language;
        String value = messages.get(selected).getProperty(key);
        if (value == null) {
            throw new IllegalStateException("Missing email copy key: " + selected + "." + key);
        }
        return value;
    }

    public String format(Language language, String key, Map<String, String> values) {
        String result = text(language, key);
        for (Map.Entry<String, String> value : values.entrySet()) {
            result = result.replace("{{" + value.getKey() + "}}", value.getValue());
        }
        return result;
    }

    public String textOr(Language language, String key, String fallbackKey) {
        Language selected = language == null ? Language.FR : language;
        return messages.get(selected).getProperty(key, text(selected, fallbackKey));
    }

    public String render(String templateName, Map<String, String> values) {
        String template = templates.get(templateName);
        if (template == null) {
            throw new IllegalStateException("Missing email template: " + templateName);
        }
        Matcher placeholder = PLACEHOLDER.matcher(template);
        while (placeholder.find()) {
            if (!values.containsKey(placeholder.group(1))) {
                throw new IllegalStateException(
                    "Missing email template value: " + templateName + "." + placeholder.group(1));
            }
        }
        String result = template;
        for (Map.Entry<String, String> value : values.entrySet()) {
            result = result.replace("{{" + value.getKey() + "}}", value.getValue());
        }
        return result;
    }

    private static Properties loadMessages(String language) {
        String path = RESOURCE_PREFIX + "messages_" + language + ".properties";
        try (InputStream stream = EmailCopyCatalog.class.getClassLoader().getResourceAsStream(path)) {
            if (stream == null) {
                throw new IllegalStateException("Missing email copy catalog: " + path);
            }
            Properties properties = new Properties();
            properties.load(new InputStreamReader(stream, StandardCharsets.UTF_8));
            return properties;
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to load email copy catalog: " + path, exception);
        }
    }

    private static String loadTextResource(String name) {
        String path = RESOURCE_PREFIX + name;
        try (InputStream stream = EmailCopyCatalog.class.getClassLoader().getResourceAsStream(path)) {
            if (stream == null) {
                throw new IllegalStateException("Missing email template: " + path);
            }
            return new String(stream.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException exception) {
            throw new IllegalStateException("Unable to load email template: " + path, exception);
        }
    }
}
