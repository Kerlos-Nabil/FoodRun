using FoodRun.Application.Features.Authentication.Dtos;

namespace FoodRun.Application.Common.Interfaces;

public interface IJwtTokenGenerator
{
    string GenerateToken(UserDto user, IEnumerable<string> roles);
}
