using AIChatbot.API.Data;
using AIChatbot.API.DTOs;
using AIChatbot.API.Models;
using AIChatbot.API.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace AIChatbot.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ChatController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IAIService _aiService;

    public ChatController(
        ApplicationDbContext context,
        IAIService aiService)
    {
        _context = context;
        _aiService = aiService;
    }

    // ============================================================
    // GET: api/Chat/conversations
    // ============================================================

    [HttpGet("conversations")]
    public async Task<IActionResult> GetConversations(
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        var conversations = await _context.Conversations
            .Where(c => c.UserId == userId.Value)
            .OrderByDescending(c => c.UpdatedAt)
            .Select(c => new
            {
                c.Id,
                c.Title,
                c.CreatedAt,
                c.UpdatedAt
            })
            .ToListAsync(cancellationToken);

        return Ok(conversations);
    }

    // ============================================================
    // POST: api/Chat/conversations
    // ============================================================

    [HttpPost("conversations")]
    public async Task<IActionResult> CreateConversation(
        CreateConversationDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        var title = string.IsNullOrWhiteSpace(request?.Title)
            ? "Start a chat"
            : request.Title.Trim();

        var conversation = new Conversation
        {
            UserId = userId.Value,
            Title = title,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        _context.Conversations.Add(conversation);

        await _context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            message = "Conversation created.",

            conversation = new
            {
                conversation.Id,
                conversation.UserId,
                conversation.Title,
                conversation.CreatedAt,
                conversation.UpdatedAt
            }
        });
    }

    // ============================================================
    // PUT: api/Chat/conversations/{conversationId}
    // Rename conversation
    // ============================================================

    [HttpPut("conversations/{conversationId}")]
    public async Task<IActionResult> RenameConversation(
        int conversationId,
        CreateConversationDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        if (request == null ||
            string.IsNullOrWhiteSpace(request.Title))
        {
            return BadRequest(new
            {
                message = "Conversation title is required."
            });
        }

        var conversation = await _context.Conversations
            .FirstOrDefaultAsync(
                c =>
                    c.Id == conversationId &&
                    c.UserId == userId.Value,
                cancellationToken);

        if (conversation == null)
        {
            return NotFound(new
            {
                message = "Conversation not found."
            });
        }

        conversation.Title = request.Title.Trim();
        conversation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            message = "Conversation renamed.",

            conversation = new
            {
                conversation.Id,
                conversation.Title,
                conversation.UpdatedAt
            }
        });
    }

    // ============================================================
    // DELETE: api/Chat/conversations/{conversationId}
    // ============================================================

    [HttpDelete("conversations/{conversationId}")]
    public async Task<IActionResult> DeleteConversation(
        int conversationId,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        var conversation = await _context.Conversations
            .FirstOrDefaultAsync(
                c =>
                    c.Id == conversationId &&
                    c.UserId == userId.Value,
                cancellationToken);

        if (conversation == null)
        {
            return NotFound(new
            {
                message = "Conversation not found."
            });
        }

        var messages = await _context.Messages
            .Where(m => m.ConversationId == conversationId)
            .ToListAsync(cancellationToken);

        _context.Messages.RemoveRange(messages);
        _context.Conversations.Remove(conversation);

        await _context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            message = "Conversation deleted successfully."
        });
    }

    // ============================================================
    // GET: api/Chat/conversations/{conversationId}/messages
    // ============================================================

    [HttpGet("conversations/{conversationId}/messages")]
    public async Task<IActionResult> GetMessages(
        int conversationId,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        var conversationExists = await _context.Conversations
            .AnyAsync(
                c =>
                    c.Id == conversationId &&
                    c.UserId == userId.Value,
                cancellationToken);

        if (!conversationExists)
        {
            return NotFound(new
            {
                message = "Conversation not found."
            });
        }

        var messages = await _context.Messages
            .Where(m => m.ConversationId == conversationId)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new
            {
                m.Id,
                m.ConversationId,
                m.Sender,
                m.Content,
                m.CreatedAt
            })
            .ToListAsync(cancellationToken);

        return Ok(messages);
    }

    // ============================================================
    // POST: api/Chat/conversations/{conversationId}/messages
    // ============================================================

    [HttpPost("conversations/{conversationId}/messages")]
    public async Task<IActionResult> SendMessage(
        int conversationId,
        ChatRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        if (request == null ||
            string.IsNullOrWhiteSpace(request.Message))
        {
            return BadRequest(new
            {
                message = "Message cannot be empty."
            });
        }

        var conversation = await _context.Conversations
            .FirstOrDefaultAsync(
                c =>
                    c.Id == conversationId &&
                    c.UserId == userId.Value,
                cancellationToken);

        if (conversation == null)
        {
            return NotFound(new
            {
                message = "Conversation not found."
            });
        }

        var messageText = request.Message.Trim();

        // --------------------------------------------------------
        // Save user message
        // --------------------------------------------------------

        var userMessage = new Message
        {
            ConversationId = conversationId,
            Sender = "User",
            Content = messageText,
            CreatedAt = DateTime.UtcNow
        };

        _context.Messages.Add(userMessage);

        // --------------------------------------------------------
        // Automatically name new conversation
        // --------------------------------------------------------

        if (string.IsNullOrWhiteSpace(conversation.Title) ||
            conversation.Title.Equals(
                "Start a chat",
                StringComparison.OrdinalIgnoreCase))
        {
            conversation.Title =
                GenerateConversationTitle(messageText);
        }

        conversation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        // --------------------------------------------------------
        // Load previous history
        // --------------------------------------------------------

        var history = await _context.Messages
            .Where(
                m =>
                    m.ConversationId == conversationId &&
                    m.Id != userMessage.Id)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new ChatHistoryItem
            {
                Sender = m.Sender,
                Content = m.Content
            })
            .ToListAsync(cancellationToken);

        // --------------------------------------------------------
        // Get AI response
        // --------------------------------------------------------

        var aiResponse = await _aiService.GetResponseAsync(
            messageText,
            history,
            cancellationToken);

        // --------------------------------------------------------
        // Save AI response
        // --------------------------------------------------------

        var assistantMessage = new Message
        {
            ConversationId = conversationId,
            Sender = "Assistant",
            Content = aiResponse,
            CreatedAt = DateTime.UtcNow
        };

        _context.Messages.Add(assistantMessage);

        conversation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        // --------------------------------------------------------
        // Return complete response
        // --------------------------------------------------------

        return Ok(new
        {
            conversation = new
            {
                conversation.Id,
                conversation.Title,
                conversation.UpdatedAt
            },

            userMessage = new
            {
                userMessage.Id,
                userMessage.ConversationId,
                userMessage.Sender,
                userMessage.Content,
                userMessage.CreatedAt
            },

            assistantMessage = new
            {
                assistantMessage.Id,
                assistantMessage.ConversationId,
                assistantMessage.Sender,
                assistantMessage.Content,
                assistantMessage.CreatedAt
            }
        });
    }

    // ============================================================
    // PUT: api/Chat/messages/{messageId}
    // Edit user message and regenerate response
    // ============================================================

    [HttpPut("messages/{messageId}")]
    public async Task<IActionResult> EditMessage(
        int messageId,
        ChatRequestDto request,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        if (request == null ||
            string.IsNullOrWhiteSpace(request.Message))
        {
            return BadRequest(new
            {
                message = "Message cannot be empty."
            });
        }

        var userMessage = await _context.Messages
            .Include(m => m.Conversation)
            .FirstOrDefaultAsync(
                m =>
                    m.Id == messageId &&
                    m.Sender == "User" &&
                    m.Conversation.UserId == userId.Value,
                cancellationToken);

        if (userMessage == null)
        {
            return NotFound(new
            {
                message = "User message not found."
            });
        }

        var conversation = userMessage.Conversation;

        userMessage.Content = request.Message.Trim();
        userMessage.CreatedAt = DateTime.UtcNow;

        // --------------------------------------------------------
        // Remove all messages after the edited user message
        // --------------------------------------------------------

        var laterMessages = await _context.Messages
            .Where(
                m =>
                    m.ConversationId == conversation.Id &&
                    m.CreatedAt > userMessage.CreatedAt &&
                    m.Id != userMessage.Id)
            .ToListAsync(cancellationToken);

        _context.Messages.RemoveRange(laterMessages);

        // --------------------------------------------------------
        // Automatically update title if this is first message
        // --------------------------------------------------------

        var firstUserMessage = await _context.Messages
            .Where(
                m =>
                    m.ConversationId == conversation.Id &&
                    m.Sender == "User")
            .OrderBy(m => m.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken);

        if (firstUserMessage != null &&
            firstUserMessage.Id == userMessage.Id)
        {
            conversation.Title =
                GenerateConversationTitle(userMessage.Content);
        }

        // --------------------------------------------------------
        // Save edited message
        // --------------------------------------------------------

        conversation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        // --------------------------------------------------------
        // Build history before edited message
        // --------------------------------------------------------

        var history = await _context.Messages
            .Where(
                m =>
                    m.ConversationId == conversation.Id &&
                    m.Id != userMessage.Id)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new ChatHistoryItem
            {
                Sender = m.Sender,
                Content = m.Content
            })
            .ToListAsync(cancellationToken);

        // --------------------------------------------------------
        // Generate new response
        // --------------------------------------------------------

        var aiResponse = await _aiService.GetResponseAsync(
            userMessage.Content,
            history,
            cancellationToken);

        var assistantMessage = new Message
        {
            ConversationId = conversation.Id,
            Sender = "Assistant",
            Content = aiResponse,
            CreatedAt = DateTime.UtcNow
        };

        _context.Messages.Add(assistantMessage);

        conversation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            conversation = new
            {
                conversation.Id,
                conversation.Title,
                conversation.UpdatedAt
            },

            userMessage = new
            {
                userMessage.Id,
                userMessage.ConversationId,
                userMessage.Sender,
                userMessage.Content,
                userMessage.CreatedAt
            },

            assistantMessage = new
            {
                assistantMessage.Id,
                assistantMessage.ConversationId,
                assistantMessage.Sender,
                assistantMessage.Content,
                assistantMessage.CreatedAt
            }
        });
    }

    // ============================================================
    // POST: api/Chat/messages/{messageId}/regenerate
    // Regenerate response belonging to a user message
    // ============================================================

    [HttpPost("messages/{messageId}/regenerate")]
    public async Task<IActionResult> RegenerateResponse(
        int messageId,
        CancellationToken cancellationToken)
    {
        var userId = GetUserId();

        if (userId == null)
            return Unauthorized();

        var userMessage = await _context.Messages
            .Include(m => m.Conversation)
            .FirstOrDefaultAsync(
                m =>
                    m.Id == messageId &&
                    m.Sender == "User" &&
                    m.Conversation.UserId == userId.Value,
                cancellationToken);

        if (userMessage == null)
        {
            return NotFound(new
            {
                message = "User message not found."
            });
        }

        var conversation = userMessage.Conversation;

        // --------------------------------------------------------
        // Find the assistant response immediately after this
        // user message
        // --------------------------------------------------------

        var assistantMessage = await _context.Messages
            .Where(
                m =>
                    m.ConversationId == conversation.Id &&
                    m.Sender == "Assistant" &&
                    m.CreatedAt > userMessage.CreatedAt)
            .OrderBy(m => m.CreatedAt)
            .FirstOrDefaultAsync(cancellationToken);

        if (assistantMessage != null)
        {
            _context.Messages.Remove(assistantMessage);
            await _context.SaveChangesAsync(cancellationToken);
        }

        // --------------------------------------------------------
        // Build history before current user message
        // --------------------------------------------------------

        var history = await _context.Messages
            .Where(
                m =>
                    m.ConversationId == conversation.Id &&
                    m.CreatedAt < userMessage.CreatedAt)
            .OrderBy(m => m.CreatedAt)
            .Select(m => new ChatHistoryItem
            {
                Sender = m.Sender,
                Content = m.Content
            })
            .ToListAsync(cancellationToken);

        // --------------------------------------------------------
        // Generate new AI response
        // --------------------------------------------------------

        var aiResponse = await _aiService.GetResponseAsync(
            userMessage.Content,
            history,
            cancellationToken);

        var newAssistantMessage = new Message
        {
            ConversationId = conversation.Id,
            Sender = "Assistant",
            Content = aiResponse,
            CreatedAt = DateTime.UtcNow
        };

        _context.Messages.Add(newAssistantMessage);

        conversation.UpdatedAt = DateTime.UtcNow;

        await _context.SaveChangesAsync(cancellationToken);

        return Ok(new
        {
            conversation = new
            {
                conversation.Id,
                conversation.Title,
                conversation.UpdatedAt
            },

            userMessage = new
            {
                userMessage.Id,
                userMessage.ConversationId,
                userMessage.Sender,
                userMessage.Content,
                userMessage.CreatedAt
            },

            assistantMessage = new
            {
                newAssistantMessage.Id,
                newAssistantMessage.ConversationId,
                newAssistantMessage.Sender,
                newAssistantMessage.Content,
                newAssistantMessage.CreatedAt
            }
        });
    }

    // ============================================================
    // Generate automatic conversation title
    // ============================================================

    private static string GenerateConversationTitle(
        string message)
    {
        if (string.IsNullOrWhiteSpace(message))
            return "Start a chat";

        var cleaned = message
            .Replace("\r", " ")
            .Replace("\n", " ")
            .Trim();

        if (cleaned.Length <= 50)
            return cleaned;

        return cleaned.Substring(0, 50).TrimEnd() + "...";
    }

    // ============================================================
    // Get logged-in user ID
    // ============================================================

    private int? GetUserId()
    {
        var userIdClaim =
            User.FindFirst(
                ClaimTypes.NameIdentifier)?.Value;

        if (int.TryParse(
            userIdClaim,
            out var userId))
        {
            return userId;
        }

        return null;
    }
}