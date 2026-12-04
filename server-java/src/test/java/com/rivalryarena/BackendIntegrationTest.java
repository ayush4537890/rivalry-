package com.rivalryarena;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.rivalryarena.config.JwtUtil;
import com.rivalryarena.websocket.Room;
import com.rivalryarena.websocket.RoomRegistry;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
public class BackendIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtUtil jwtUtil;

    @Autowired
    private RoomRegistry roomRegistry;

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    public void testHealthEndpoint() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    public void testGuestAuthAndTokenValidation() throws Exception {
        MvcResult res = mockMvc.perform(post("/api/auth/guest")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").isNotEmpty())
                .andExpect(jsonPath("$.user.guest").value(true))
                .andReturn();

        JsonNode json = mapper.readTree(res.getResponse().getContentAsString());
        String token = json.get("token").asText();
        assertTrue(jwtUtil.validateToken(token));

        // Verify /api/auth/me works with valid token and rejects tampered token
        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/auth/me")
                        .header("Authorization", "Bearer " + token + "tamper"))
                .andExpect(status().isUnauthorized());

        mockMvc.perform(get("/api/auth/me"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    public void testRegisterLoginAndNoPasswordHashExposure() throws Exception {
        String uname = "qauser_" + System.currentTimeMillis();

        // Short password rejected
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", uname, "password", "12"))))
                .andExpect(status().isBadRequest());

        // Valid registration
        MvcResult regRes = mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", uname, "password", "Secret123!"))))
                .andExpect(status().isOk())
                .andReturn();

        String regBody = regRes.getResponse().getContentAsString();
        JsonNode regJson = mapper.readTree(regBody);
        String userId = regJson.get("user").get("id").asText();

        // DEF-002: passwordHash must NOT be serialized in HTTP response
        assertFalse(regBody.contains("passwordHash"), "Security leak: passwordHash exposed in register response!");

        // DEF-004: Duplicate username with trailing whitespace must be rejected
        mockMvc.perform(post("/api/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", uname + " ", "password", "Secret123!"))))
                .andExpect(status().isBadRequest());

        // Login with valid credentials
        MvcResult loginRes = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", uname, "password", "Secret123!"))))
                .andExpect(status().isOk())
                .andReturn();
        assertFalse(loginRes.getResponse().getContentAsString().contains("passwordHash"),
                "Security leak: passwordHash exposed in login response!");

        // Login with wrong password
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(Map.of("username", uname, "password", "WrongPass"))))
                .andExpect(status().isUnauthorized());

        // User profile endpoint must NOT leak passwordHash
        MvcResult profileRes = mockMvc.perform(get("/api/users/" + userId))
                .andExpect(status().isOk())
                .andReturn();
        assertFalse(profileRes.getResponse().getContentAsString().contains("passwordHash"),
                "Security leak: passwordHash exposed in /api/users/{id}!");
    }

    @Test
    public void testMatchRecordingAndTitlesRetrieval() throws Exception {
        String p1 = "p1_" + System.currentTimeMillis();
        String p2 = "p2_" + System.currentTimeMillis();

        Map<String, Object> payload = Map.of(
                "mode", "title",
                "format", 3,
                "winner", p1,
                "titleMode", true,
                "finalScore", new int[]{2, 1},
                "players", new Object[]{
                        Map.of("id", p1, "username", "Alpha"),
                        Map.of("id", p2, "username", "Beta")
                }
        );

        mockMvc.perform(post("/api/matches")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(mapper.writeValueAsString(payload)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.match.winnerId").value(p1));

        mockMvc.perform(get("/api/matches").param("userId", p1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.matches").isArray());

        mockMvc.perform(get("/api/titles/" + p1))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.titles").isArray());

        // Missing userId parameter
        mockMvc.perform(get("/api/matches"))
                .andExpect(status().isBadRequest());
    }

    @Test
    public void testRoomRegistryLifecycle() {
        Room room = roomRegistry.createRoom("sess_host_1", "u1", "HostUser", Map.of("format", 3));
        assertNotNull(room.getCode());
        assertEquals(4, room.getCode().length());

        Optional<Room> found = roomRegistry.getRoom(room.getCode());
        assertTrue(found.isPresent());
        assertEquals("HostUser", found.get().getHostUsername());

        roomRegistry.removeRoom(room.getCode());
        assertTrue(roomRegistry.getRoom(room.getCode()).isEmpty());
    }
}
