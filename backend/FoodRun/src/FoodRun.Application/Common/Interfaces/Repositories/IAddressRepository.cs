using FoodRun.Domain.Entities;

namespace FoodRun.Application.Common.Interfaces.Repositories;

public interface IAddressRepository : IRepository<Address>
{
    Task<IReadOnlyList<Address>> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
    Task<Address?> GetDefaultByUserIdAsync(Guid userId, CancellationToken cancellationToken = default);
}
