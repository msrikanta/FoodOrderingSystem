using System.Net.Http.Json;
using System.Text.Json;

namespace AIChatbot.API.Services;

public class AIService : IAIService
{
    private readonly HttpClient _httpClient;
    private readonly IConfiguration _configuration;

    public AIService(
        HttpClient httpClient,
        IConfiguration configuration)
    {
        _httpClient = httpClient;
        _configuration = configuration;
    }

    public async Task<string> GetResponseAsync(
        string message,
        List<ChatHistoryItem> history,
        CancellationToken cancellationToken = default)
    {
        var apiKey = _configuration["Gemini:ApiKey"];

        if (string.IsNullOrWhiteSpace(apiKey))
        {
            throw new InvalidOperationException(
                "Gemini API key is not configured.");
        }

        var model = _configuration["Gemini:Model"]
            ?? "gemini-3.5-flash";

        var url =
            $"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={apiKey}";

        var conversationText = new List<string>();

        foreach (var item in history)
        {
            var role = item.Sender.Equals(
                "User",
                StringComparison.OrdinalIgnoreCase)
                ? "User"
                : "Assistant";

            conversationText.Add(
                $"{role}: {item.Content}");
        }

        conversationText.Add($"User: {message}");

        var combinedPrompt = string.Join(
            "\n\n",
            conversationText);

        var requestBody = new
        {
            contents = new[]
            {
                new
                {
                    parts = new[]
                    {
                        new
                        {
                            text = combinedPrompt
                        }
                    }
                }
            }
        };

        using var response = await _httpClient.PostAsJsonAsync(
            url,
            requestBody,
            cancellationToken);

        var responseContent =
            await response.Content.ReadAsStringAsync(
                cancellationToken);

        if (!response.IsSuccessStatusCode)
        {
            throw new InvalidOperationException(
                $"Gemini API error: {responseContent}");
        }

        using var json =
            JsonDocument.Parse(responseContent);

        if (!json.RootElement.TryGetProperty(
                "candidates",
                out var candidates) ||
            candidates.GetArrayLength() == 0)
        {
            return "Gemini did not return a response.";
        }

        var candidate = candidates[0];

        if (!candidate.TryGetProperty(
                "content",
                out var content))
        {
            return "Gemini returned an invalid response.";
        }

        if (!content.TryGetProperty(
                "parts",
                out var parts) ||
            parts.GetArrayLength() == 0)
        {
            return "Gemini returned an empty response.";
        }

        var text = parts[0]
            .GetProperty("text")
            .GetString();

        return text ??
               "I couldn't generate a response.";
    }
}