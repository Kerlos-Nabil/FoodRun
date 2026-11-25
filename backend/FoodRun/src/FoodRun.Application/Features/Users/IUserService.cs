using FoodRun.Application.Features.Authentication.Dtos;
using FoodRun.Application.Features.Users.Dtos;

namespace FoodRun.Application.Features.Users;

public interface IUserService
{
    Task<IReadOnlyList<UserDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<UserDto> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<UserDto> UpdateAsync(Guid id, UpdateProfileRequest request, CancellationToken cancellationToken = default);
}
