namespace AIChatbot.API.Services;

public interface IAIService
{
    Task<string> GetResponseAsync(
        string message,
        List<ChatHistoryItem> history,
        CancellationToken cancellationToken = default);
}