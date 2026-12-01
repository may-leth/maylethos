package io.github.mayleth.maylethos.profile;

import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.HttpHeaders;
import org.springframework.test.web.servlet.assertj.MockMvcTester;

import static org.assertj.core.api.Assertions.assertThat;

@SpringBootTest(properties = {
        "maylethos.profile.name=Test Name",
        "maylethos.profile.role.es=Rol de prueba",
        "maylethos.profile.role.en=Test role",
        "maylethos.profile.stack[0]=Java",
        "maylethos.profile.stack[1]=Spring Boot"
})
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class ProfileApiIntegrationTest {

    @Autowired
    private MockMvcTester mockMvc;

    @Test
    void getProfile_noAcceptLanguage_returnsSpanishProfile() {
        assertThat(mockMvc.get().uri("/api/me"))
                .hasStatusOk()
                .bodyJson()
                .isLenientlyEqualTo("""
                        {"name": "Test Name", "role": "Rol de prueba", "stack": ["Java", "Spring Boot"]}
                        """);
    }

    @Test
    void getProfile_englishAcceptLanguage_returnsEnglishRole() {
        assertThat(mockMvc.get().uri("/api/me").header(HttpHeaders.ACCEPT_LANGUAGE, "en-US,en;q=0.9"))
                .hasStatusOk()
                .bodyJson()
                .extractingPath("$.role")
                .isEqualTo("Test role");
    }
}