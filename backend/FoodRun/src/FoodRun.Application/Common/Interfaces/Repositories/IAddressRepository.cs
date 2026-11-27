using FoodRun.Domain.Entities;

namespace FoodRun.Application.Common.Interfaces.Repositories;

public interface IAddressRepository : IRepository<Address>
{
    Task<IReadOnlyList<Address>> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default);
    Task<Address?> GetDefaultByUserIdAsync(string userId, CancellationToken cancellationToken = default);
}
