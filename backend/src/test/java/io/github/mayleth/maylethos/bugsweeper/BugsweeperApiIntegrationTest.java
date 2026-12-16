package io.github.mayleth.maylethos.bugsweeper;

import com.jayway.jsonpath.JsonPath;
import io.github.mayleth.maylethos.TestcontainersConfiguration;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.MediaType;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.assertj.MockMvcTester;
import org.springframework.test.web.servlet.assertj.MvcTestResult;

import java.time.Clock;
import java.time.Instant;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.when;

@SpringBootTest
@AutoConfigureMockMvc
@Import(TestcontainersConfiguration.class)
class BugsweeperApiIntegrationTest {

    private static final String CLIENT_IP = "203.0.113.7";
    private static final Instant STARTED_AT = Instant.parse("2026-12-15T10:00:00Z");

    @Autowired
    private MockMvcTester mockMvc;

    @Autowired
    private StringRedisTemplate redis;

    @Autowired
    private JdbcTemplate jdbc;

    @MockitoBean
    private Clock clock;

    @BeforeEach
    void cleanUp() {
        redis.delete(redis.keys("bugsweeper*"));
        jdbc.update("DELETE FROM bugsweeper_scores");
    }

    @Test
    void startGame_anyClient_returnsCreatedWithAGameId() throws Exception {
        when(clock.instant()).thenReturn(STARTED_AT);

        MvcTestResult result = mockMvc.post().uri("/api/bugsweeper/games").exchange();

        assertThat(result).hasStatus(201).hasContentType(MediaType.APPLICATION_JSON);
        assertThat(UUID.fromString(JsonPath.read(result.getResponse().getContentAsString(), "$.gameId"))).isNotNull();
    }

    @Test
    void finishGame_firstWin_returnsServerMeasuredSecondsAsNewRecord() throws Exception {
        String gameId = startGame(CLIENT_IP);
        when(clock.instant()).thenReturn(STARTED_AT.plusSeconds(38));

        MvcTestResult result = finish(gameId).exchange();

        assertThat(result).hasStatus(200);
        assertThat(result).bodyJson().extractingPath("$.seconds").isEqualTo(38);
        assertThat(result).bodyJson().extractingPath("$.newRecord").isEqualTo(true);
    }

    @Test
    void finishGame_slowerThanTheRecord_isNotNewRecord() throws Exception {
        playAndSave("pato_dev", 42);
        String gameId = startGame(CLIENT_IP);
        when(clock.instant()).thenReturn(STARTED_AT.plusSeconds(50));

        MvcTestResult result = finish(gameId).exchange();

        assertThat(result).bodyJson().extractingPath("$.newRecord").isEqualTo(false);
    }

    @Test
    void finishGame_twice_returnsConflict() throws Exception {
        String gameId = startGame(CLIENT_IP);
        assertThat(finish(gameId)).hasStatus(200);

        assertThat(finish(gameId)).hasStatus(409).hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
    }

    @Test
    void finishGame_unknownGame_returnsNotFound() {
        assertThat(finish(UUID.randomUUID().toString()))
            .hasStatus(404)
            .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
    }

    @Test
    void finishGame_invalidGameId_returnsBadRequest() {
        assertThat(finish("not-a-uuid")).hasStatus(400);
    }

    @Test
    void saveScore_finishedGame_returnsCreatedAndShowsInTheRanking() throws Exception {
        String gameId = startGame(CLIENT_IP);
        when(clock.instant()).thenReturn(STARTED_AT.plusSeconds(38));
        assertThat(finish(gameId)).hasStatus(200);

        MvcTestResult result = save(gameId, "Peña Ñú", CLIENT_IP).exchange();

        assertThat(result).hasStatus(201);
        assertThat(result).bodyJson().extractingPath("$.nickname").isEqualTo("Peña Ñú");
        assertThat(result).bodyJson().extractingPath("$.seconds").isEqualTo(38);
        assertThat(result).bodyJson().extractingPath("$.improved").isEqualTo(true);
        assertThat(ranking()).bodyJson().isLenientlyEqualTo("""
            [{"position": 1, "nickname": "Peña Ñú", "seconds": 38}]
            """);
    }

    @Test
    void saveScore_slowerTimeForTheSameNicknameInAnotherCase_keepsTheBestTime() throws Exception {
        playAndSave("may_dev", 40);
        String gameId = startGame(CLIENT_IP);
        when(clock.instant()).thenReturn(STARTED_AT.plusSeconds(55));
        finish(gameId).exchange();

        MvcTestResult result = save(gameId, "MAY_DEV", CLIENT_IP).exchange();

        assertThat(result).hasStatus(201);
        assertThat(result).bodyJson().extractingPath("$.nickname").isEqualTo("may_dev");
        assertThat(result).bodyJson().extractingPath("$.seconds").isEqualTo(40);
        assertThat(result).bodyJson().extractingPath("$.improved").isEqualTo(false);
        assertThat(ranking()).bodyJson().isLenientlyEqualTo("""
            [{"position": 1, "nickname": "may_dev", "seconds": 40}]
            """);
    }

    @Test
    void saveScore_fasterTimeForTheSameNickname_replacesTheOldTime() throws Exception {
        playAndSave("may_dev", 40);
        playAndSave("May_Dev", 30);

        assertThat(ranking()).bodyJson().isLenientlyEqualTo("""
            [{"position": 1, "nickname": "May_Dev", "seconds": 30}]
            """);
    }

    @Test
    void saveScore_sameGameTwice_returnsConflict() throws Exception {
        String gameId = startGame(CLIENT_IP);
        finish(gameId).exchange();
        assertThat(save(gameId, "may_dev", CLIENT_IP)).hasStatus(201);

        assertThat(save(gameId, "otro_mote", CLIENT_IP)).hasStatus(409);
    }

    @Test
    void saveScore_unfinishedGame_returnsConflict() throws Exception {
        String gameId = startGame(CLIENT_IP);

        assertThat(save(gameId, "may_dev", CLIENT_IP)).hasStatus(409);
    }

    @Test
    void saveScore_unknownGame_returnsNotFound() {
        assertThat(save(UUID.randomUUID().toString(), "may_dev", CLIENT_IP)).hasStatus(404);
    }

    @Test
    void saveScore_invalidNicknames_returnBadRequest() throws Exception {
        String gameId = startGame(CLIENT_IP);
        finish(gameId).exchange();

        for (String nickname : new String[] {"ab", "diecisiete_letras", " may", "may ", "may  dev", "<b>may</b>", "may😀"}) {
            assertThat(save(gameId, nickname, CLIENT_IP)).as(nickname).hasStatus(400);
        }
    }

    @Test
    void saveScore_blockedNickname_returnsBadRequest() throws Exception {
        String gameId = startGame(CLIENT_IP);
        finish(gameId).exchange();

        assertThat(save(gameId, "Mierda dev", CLIENT_IP))
            .hasStatus(400)
            .hasContentType(MediaType.APPLICATION_PROBLEM_JSON);
    }

    @Test
    void saveScore_tooManyFromOneClient_returnsTooManyRequests() {
        String unknownGame = UUID.randomUUID().toString();
        for (int i = 0; i < 5; i++) {
            assertThat(save(unknownGame, "may_dev", CLIENT_IP)).hasStatus(404);
        }

        assertThat(save(unknownGame, "may_dev", CLIENT_IP)).hasStatus(429);
    }

    @Test
    void getRanking_moreThanTenNicknames_returnsTheTenFastestWithTiesOldestFirst() throws Exception {
        playAndSave("tardona", 99);
        for (int i = 1; i <= 9; i++) {
            playAndSave("pato_" + i, 10 + i);
        }
        playAndSave("empate", 11);

        assertThat(ranking()).bodyJson().isLenientlyEqualTo("""
            [
              {"position": 1, "nickname": "pato_1", "seconds": 11},
              {"position": 2, "nickname": "empate", "seconds": 11},
              {"position": 3, "nickname": "pato_2", "seconds": 12},
              {"position": 4, "nickname": "pato_3", "seconds": 13},
              {"position": 5, "nickname": "pato_4", "seconds": 14},
              {"position": 6, "nickname": "pato_5", "seconds": 15},
              {"position": 7, "nickname": "pato_6", "seconds": 16},
              {"position": 8, "nickname": "pato_7", "seconds": 17},
              {"position": 9, "nickname": "pato_8", "seconds": 18},
              {"position": 10, "nickname": "pato_9", "seconds": 19}
            ]
            """);
    }

    @Test
    void getRanking_noScores_returnsAnEmptyList() {
        assertThat(ranking()).hasStatus(200).bodyJson().isLenientlyEqualTo("[]");
    }

    private void playAndSave(String nickname, int seconds) throws Exception {
        String clientIp = "198.51.100." + Math.abs(nickname.hashCode() % 250);
        String gameId = startGame(clientIp);
        when(clock.instant()).thenReturn(STARTED_AT.plusSeconds(seconds));
        assertThat(finish(gameId)).hasStatus(200);
        assertThat(save(gameId, nickname, clientIp)).hasStatus(201);
    }

    private String startGame(String clientIp) throws Exception {
        when(clock.instant()).thenReturn(STARTED_AT);
        MvcTestResult result = mockMvc.post().uri("/api/bugsweeper/games").with(request -> {
            request.setRemoteAddr(clientIp);
            return request;
        }).exchange();
        return JsonPath.read(result.getResponse().getContentAsString(), "$.gameId");
    }

    private MockMvcTester.MockMvcRequestBuilder finish(String gameId) {
        return mockMvc.post().uri("/api/bugsweeper/games/{gameId}/finish", gameId);
    }

    private MockMvcTester.MockMvcRequestBuilder save(String gameId, String nickname, String clientIp) {
        String body = "{\"nickname\": \"%s\"}".formatted(nickname.replace("\"", "\\\""));
        return mockMvc.post().uri("/api/bugsweeper/games/{gameId}/score", gameId)
            .contentType(MediaType.APPLICATION_JSON)
            .content(body)
            .with(request -> {
                request.setRemoteAddr(clientIp);
                return request;
            });
    }

    private MockMvcTester.MockMvcRequestBuilder ranking() {
        return mockMvc.get().uri("/api/bugsweeper/scores");
    }
}
