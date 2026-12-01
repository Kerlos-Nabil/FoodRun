using FoodRun.Application.Features.Authentication.Dtos;
using FoodRun.Application.Features.Users.Dtos;

namespace FoodRun.Application.Features.Users;

public interface IUserService
{
    Task<IReadOnlyList<UserDto>> GetAllAsync(CancellationToken cancellationToken = default);
    Task<UserDto> GetByIdAsync(string id, CancellationToken cancellationToken = default);
    Task<UserDto> UpdateAsync(string id, UpdateProfileRequest request, CancellationToken cancellationToken = default);
    Task<UserDto> UpdateRoleAsync(string id, UpdateUserRoleRequest request, CancellationToken cancellationToken = default);
}
