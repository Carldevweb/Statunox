package dev.statunox.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.PropertySource;

@Configuration
@PropertySource(value = "classpath:api-content/openapi.properties", encoding = "UTF-8")
public class OpenApiConfig {
    @Bean
    OpenAPI statunoxOpenApi(
        @Value("${statunox.openapi.title}") String title,
        @Value("${statunox.openapi.version}") String version,
        @Value("${statunox.openapi.description}") String description
    ) {
        return new OpenAPI().info(new Info()
            .title(title)
            .version(version)
            .description(description));
    }
}
