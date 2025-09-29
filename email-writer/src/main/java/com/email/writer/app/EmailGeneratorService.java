package com.email.writer.app;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.Map;
import java.util.Objects;

@Service
public class EmailGeneratorService {

    private final WebClient webClient;


    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;


    public EmailGeneratorService(WebClient.Builder webclientBuilder) {
        this.webClient = webclientBuilder.build();
    }

//    public  String generateEmailReply(EmailRequest emailRequest){
//        String prompt = buildPrompt(emailRequest);
//        Map<String, Object> requstBody = Map.of(
//                "contents", new Object[]{
//                        Map.of("parts", new Object[]{
//                                Map.of("text",prompt)
//                        })
//                }
//        );
//
//        String response = webClient.post().uri(geminiApiUrl + geminiApiKey).header("Content-Type","application/json")
//                .bodyValue(requstBody)
//                .retrieve().bodyToMono(String.class).block();
//
//        return extractResonseContent(response);
//
//    }

    public String generateEmailReply(EmailRequest emailRequest) {
        String prompt = buildPrompt(emailRequest);

        // ✅ Fixed spelling mistake (was `requstBody`)
        Map<String, Object> requestBody = Map.of(
                "contents", new Object[]{
                        Map.of("parts", new Object[]{
                                Map.of("text", prompt)
                        })
                }
        );

        String response = webClient.post()
                .uri("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + geminiApiKey)
                .header("Content-Type", "application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        return extractResonseContent(response);
    }


    private String extractResonseContent(String response) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootnode = mapper.readTree(response);
            return rootnode.path("candidates").get(0).path("content").path("parts").get(0).path("text").asText();
        }catch (Exception e){
            return "Error processing request: "+ e.getMessage();
        }
    }

    private String buildPrompt(EmailRequest emailRequest) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("Generate a professional email reply for the following email content. Please don't generate a subject line ");
        if(emailRequest.getTone()!=null & !emailRequest.getTone().isEmpty());
            prompt.append("Use a ").append(emailRequest.getTone()).append(" tone.");

        prompt.append("\nOriginal email: \n").append(emailRequest.getEmailcontent());
        return  prompt.toString();
    }
}
