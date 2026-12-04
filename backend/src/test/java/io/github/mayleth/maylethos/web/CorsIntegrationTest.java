package io.github.mayleth.maylethos.web;

import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = "maylethos.cors.allowed-origins=" + CorsIntegrationTest.ALLOWED_ORIGIN)
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class CorsIntegrationTest {

    static final String ALLOWED_ORIGIN = "https://maylethos.example";

    @Autowired
    private MockMvcTester mockMvc;

    @Test
    void preflight_allowedOrigin_allowsPost() {
        assertThat(mockMvc.options().uri("/api/contact")
            .header(HttpHeaders.ORIGIN, ALLOWED_ORIGIN)
            .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST")
            .header(HttpHeaders.ACCESS_CONTROL_REQUEST_HEADERS, HttpHeaders.CONTENT_TYPE))
            .hasStatusOk()
            .headers()
            .hasValue(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, ALLOWED_ORIGIN);
    }

    @Test
    void preflight_unknownOrigin_isForbidden() {
        assertThat(mockMvc.options().uri("/api/contact")
            .header(HttpHeaders.ORIGIN, "https://unknown.example")
            .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "POST"))
            .hasStatus(HttpStatus.FORBIDDEN);
    }

    @Test
    void preflight_unsupportedMethod_isForbidden() {
        assertThat(mockMvc.options().uri("/api/contact")
            .header(HttpHeaders.ORIGIN, ALLOWED_ORIGIN)
            .header(HttpHeaders.ACCESS_CONTROL_REQUEST_METHOD, "DELETE"))
            .hasStatus(HttpStatus.FORBIDDEN);
    }

    @Test
    void getProfile_allowedOrigin_exposesRetryAfterHeader() {
        assertThat(mockMvc.get().uri("/api/me").header(HttpHeaders.ORIGIN, ALLOWED_ORIGIN))
            .hasStatusOk()
            .headers()
            .hasValue(HttpHeaders.ACCESS_CONTROL_ALLOW_ORIGIN, ALLOWED_ORIGIN)
            .hasValue(HttpHeaders.ACCESS_CONTROL_EXPOSE_HEADERS, HttpHeaders.RETRY_AFTER);
    }
}
