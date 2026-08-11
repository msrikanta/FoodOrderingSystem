using AIChatbot.API.Data;
using AIChatbot.API.DTOs;
using AIChatbot.API.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;

namespace AIChatbot.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly IConfiguration _configuration;


    public AuthController(
        ApplicationDbContext context,
        IConfiguration configuration)
    {
        _context = context;
        _configuration = configuration;
    }


    // ============================================================
    // REGISTER
    // POST: api/Auth/register
    //
    // Registers the user AND immediately generates a JWT.
    // This allows the frontend to automatically log in.
    // ============================================================

    [HttpPost("register")]
    public async Task<IActionResult> Register(
        RegisterDto request,
        CancellationToken cancellationToken)
    {
        if (request == null)
        {
            return BadRequest(new
            {
                message = "Registration data is required."
            });
        }


        // --------------------------------------------------------
        // Validate name
        // --------------------------------------------------------

        if (string.IsNullOrWhiteSpace(request.Name))
        {
            return BadRequest(new
            {
                message = "Name is required."
            });
        }


        // --------------------------------------------------------
        // Validate email
        // --------------------------------------------------------

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            return BadRequest(new
            {
                message = "Email is required."
            });
        }


        // --------------------------------------------------------
        // Validate password
        // --------------------------------------------------------

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new
            {
                message = "Password is required."
            });
        }


        if (request.Password.Length < 6)
        {
            return BadRequest(new
            {
                message =
                    "Password must contain at least 6 characters."
            });
        }


        // --------------------------------------------------------
        // Clean values
        // --------------------------------------------------------

        var name =
            request.Name.Trim();

        var email =
            request.Email.Trim().ToLowerInvariant();


        // --------------------------------------------------------
        // Check existing user
        // --------------------------------------------------------

        var existingUser =
            await _context.Users
                .FirstOrDefaultAsync(
                    u => u.Email == email,
                    cancellationToken);


        if (existingUser != null)
        {
            return BadRequest(new
            {
                message =
                    "Email is already registered."
            });
        }


        // --------------------------------------------------------
        // Create user
        // --------------------------------------------------------

        var user = new User
        {
            Name = name,

            Email = email,

            PasswordHash =
                BCrypt.Net.BCrypt.HashPassword(
                    request.Password),

            Role = "User"
        };


        _context.Users.Add(user);


        await _context.SaveChangesAsync(
            cancellationToken);


        // --------------------------------------------------------
        // Generate JWT
        // --------------------------------------------------------

        var token =
            GenerateJwtToken(user);


        // --------------------------------------------------------
        // Return token + user
        //
        // Frontend stores these in localStorage and redirects
        // directly to index.html.
        // --------------------------------------------------------

        return Ok(new
        {
            message =
                "Registration successful.",

            token,

            user = new
            {
                user.Id,
                user.Name,
                user.Email,
                user.Role
            }
        });
    }


    // ============================================================
    // LOGIN
    // POST: api/Auth/login
    // ============================================================

    [HttpPost("login")]
    public async Task<IActionResult> Login(
        LoginDto request,
        CancellationToken cancellationToken)
    {
        if (request == null)
        {
            return BadRequest(new
            {
                message =
                    "Login data is required."
            });
        }


        // --------------------------------------------------------
        // Validate email
        // --------------------------------------------------------

        if (string.IsNullOrWhiteSpace(request.Email))
        {
            return BadRequest(new
            {
                message =
                    "Email is required."
            });
        }


        // --------------------------------------------------------
        // Validate password
        // --------------------------------------------------------

        if (string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new
            {
                message =
                    "Password is required."
            });
        }


        var email =
            request.Email
                .Trim()
                .ToLowerInvariant();


        // --------------------------------------------------------
        // Find user
        // --------------------------------------------------------

        var user =
            await _context.Users
                .FirstOrDefaultAsync(
                    u => u.Email == email,
                    cancellationToken);


        if (user == null)
        {
            return Unauthorized(new
            {
                message =
                    "Invalid email or password."
            });
        }


        // --------------------------------------------------------
        // Verify password
        // --------------------------------------------------------

        var passwordValid =
            BCrypt.Net.BCrypt.Verify(
                request.Password,
                user.PasswordHash);


        if (!passwordValid)
        {
            return Unauthorized(new
            {
                message =
                    "Invalid email or password."
            });
        }


        // --------------------------------------------------------
        // Generate JWT
        // --------------------------------------------------------

        var token =
            GenerateJwtToken(user);


        // --------------------------------------------------------
        // Return login response
        // --------------------------------------------------------

        return Ok(new
        {
            message =
                "Login successful.",

            token,

            user = new
            {
                user.Id,
                user.Name,
                user.Email,
                user.Role
            }
        });
    }


    // ============================================================
    // GENERATE JWT
    // ============================================================

    private string GenerateJwtToken(User user)
    {
        var key =
            _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException(
                "JWT key is missing.");


        var issuer =
            _configuration["Jwt:Issuer"]
            ?? throw new InvalidOperationException(
                "JWT issuer is missing.");


        var audience =
            _configuration["Jwt:Audience"]
            ?? throw new InvalidOperationException(
                "JWT audience is missing.");


        // --------------------------------------------------------
        // Claims
        // --------------------------------------------------------

        var claims =
            new List<Claim>
            {
                new Claim(
                    ClaimTypes.NameIdentifier,
                    user.Id.ToString()),

                new Claim(
                    ClaimTypes.Name,
                    user.Name),

                new Claim(
                    ClaimTypes.Email,
                    user.Email),

                new Claim(
                    ClaimTypes.Role,
                    user.Role)
            };


        // --------------------------------------------------------
        // Security key
        // --------------------------------------------------------

        var securityKey =
            new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key));


        var credentials =
            new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256);


        // --------------------------------------------------------
        // JWT
        // --------------------------------------------------------

        var token =
            new JwtSecurityToken(
                issuer: issuer,

                audience: audience,

                claims: claims,

                expires:
                    DateTime.UtcNow.AddHours(2),

                signingCredentials:
                    credentials);


        // --------------------------------------------------------
        // Convert token to string
        // --------------------------------------------------------

        return new JwtSecurityTokenHandler()
            .WriteToken(token);
    }
}